import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CDP_URL = 'http://127.0.0.1:29229';

const ROUTES = ['/', '/modules', '/admin', '/settings'];
const PRESETS = [
  { id: 'default', expectedTheme: null },
  { id: 'obsidian', expectedTheme: 'dark' },
  { id: 'editorial', expectedTheme: 'light' },
  { id: 'swiss', expectedTheme: 'light' },
  { id: 'glass', expectedTheme: 'dark' },
  { id: 'terminal', expectedTheme: 'dark' },
  { id: 'botanical', expectedTheme: 'light' },
  { id: 'brutalist', expectedTheme: 'light' },
  { id: 'atelier', expectedTheme: 'dark' },
  { id: 'nordic', expectedTheme: 'light' },
  { id: 'cyber', expectedTheme: 'dark' },
  { id: 'terracotta', expectedTheme: 'light' },
  { id: 'blueprint', expectedTheme: 'dark' },
  { id: 'pastel', expectedTheme: 'light' },
  { id: 'zen', expectedTheme: 'light' },
  { id: 'quant', expectedTheme: 'dark' },
  { id: 'solarpunk', expectedTheme: 'light' },
];

class CdpClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.errors = [];

    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) {
          reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        } else {
          resolve(msg.result);
        }
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.errors.push(
          msg.params.exceptionDetails?.text ||
            msg.params.exceptionDetails?.exception?.description ||
            'Uncaught exception',
        );
      } else if (
        msg.method === 'Runtime.consoleAPICalled' &&
        msg.params.type === 'error'
      ) {
        this.errors.push(
          msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '),
        );
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJson(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression: `(async () => { const tick = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return JSON.stringify(await (async () => { ${expression} })()); })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        res.exceptionDetails.exception?.description ||
          res.exceptionDetails.text,
      );
    }
    return res.result.value ? JSON.parse(res.result.value) : null;
  }

  async navigate(url) {
    await this.send('Page.navigate', { url });
    await delay(450);
  }

  async setViewport(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: mobile ? 2 : 1,
      mobile,
    });
    await delay(120);
  }
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await delay(200);
  }
  throw new Error(`Preview server did not become ready at ${url}`);
}

async function run() {
  const viteBin = resolve(process.cwd(), 'node_modules/vite/bin/vite.js');
  const outDir = mkdtempSync(join(tmpdir(), 'w-frontend-audit-'));

  let preview = null;
  let browserWs = null;
  let browserCdp = null;
  let browserContextId = null;
  let targetId = null;
  let ws = null;
  let cleanedUp = false;

  const stopPreviewAndTmp = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (preview && !preview.killed) {
      preview.kill('SIGTERM');
    }
    rmSync(outDir, { recursive: true, force: true });
  };

  const onSignal = (signal) => {
    stopPreviewAndTmp();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  const failures = [];

  try {
    const viteEnv = { ...process.env, VITE_BASE_PATH: '/' };

    // Build a fresh root-path bundle into an isolated temp directory so dist/ is untouched
    execFileSync(
      process.execPath,
      [viteBin, 'build', '--outDir', outDir, '--emptyOutDir'],
      {
        stdio: 'pipe',
        env: viteEnv,
      },
    );

    preview = spawn(
      process.execPath,
      [
        viteBin,
        'preview',
        '--outDir',
        outDir,
        '--host',
        '127.0.0.1',
        '--port',
        String(PORT),
        '--strictPort',
      ],
      { stdio: 'pipe', env: viteEnv },
    );

    await waitForServer(`${BASE_URL}/`);

    // Create an isolated incognito browser context so user tabs/localStorage are never touched
    const versionRes = await fetch(`${CDP_URL}/json/version`);
    const versionInfo = await versionRes.json();
    browserWs = new WebSocket(versionInfo.webSocketDebuggerUrl);
    await new Promise((resolveOpen, rejectOpen) => {
      browserWs.addEventListener('open', resolveOpen, { once: true });
      browserWs.addEventListener('error', rejectOpen, { once: true });
    });
    browserCdp = new CdpClient(browserWs);
    const ctx = await browserCdp.send('Target.createBrowserContext', {
      disposeOnDetach: true,
    });
    browserContextId = ctx.browserContextId;

    const created = await browserCdp.send('Target.createTarget', {
      url: `${BASE_URL}/modules`,
      browserContextId,
    });
    targetId = created.targetId;

    const listRes = await fetch(`${CDP_URL}/json/list`);
    const targets = await listRes.json();
    const target = targets.find((t) => t.id === targetId);
    const pageWsUrl =
      target?.webSocketDebuggerUrl ||
      `${CDP_URL.replace(/^http/, 'ws')}/devtools/page/${targetId}`;

    ws = new WebSocket(pageWsUrl);
    await new Promise((resolveOpen, rejectOpen) => {
      ws.addEventListener('open', resolveOpen, { once: true });
      ws.addEventListener('error', rejectOpen, { once: true });
    });

    const cdp = new CdpClient(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.navigate(`${BASE_URL}/modules`);

    // 1. Audit all 4 routes at 1440x900 and 390x844
    const routeReport = [];
    for (const route of ROUTES) {
      for (const vp of [
        { name: 'desktop', w: 1440, h: 900, mobile: false },
        { name: 'mobile', w: 390, h: 844, mobile: true },
      ]) {
        await cdp.setViewport(vp.w, vp.h, vp.mobile);
        await cdp.navigate(`${BASE_URL}${route}`);
        const metrics = await cdp.evalJson(`
          const de = document.documentElement;
          return {
            overflowPx: Math.max(0, de.scrollWidth - window.innerWidth),
            h1: document.querySelector('h1')?.textContent?.trim() || '',
            hasTrigger: Boolean(document.querySelector('.style-picker__trigger')),
          };
        `);
        routeReport.push({ route, viewport: vp.name, ...metrics });
        if (metrics.overflowPx > 1) {
          failures.push(
            `Horizontal overflow on ${route} (${vp.name}): ${metrics.overflowPx}px`,
          );
        }
        if (!metrics.hasTrigger) {
          failures.push(`Missing style switcher trigger on ${route}`);
        }
      }
    }

    // 2. Audit mobile short-screen popover bounds (390x568)
    await cdp.setViewport(390, 568, true);
    await cdp.navigate(`${BASE_URL}/modules`);
    const mobilePopover = await cdp.evalJson(`
      const trigger = document.querySelector('.style-picker__trigger');
      trigger.click();
      await tick();
      const pop = document.querySelector('.style-popover');
      const grid = document.querySelector('.style-popover__grid');
      const opts = [...document.querySelectorAll('.style-option')];
      const rect = pop.getBoundingClientRect();
      grid.scrollTop = grid.scrollHeight;
      await tick();
      const lastRect = opts[opts.length - 1].getBoundingClientRect();
      const gridRect = grid.getBoundingClientRect();
      trigger.click();
      await tick();
      return {
        optionCount: opts.length,
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        bottom: Math.round(rect.bottom),
        viewportW: window.innerWidth,
        viewportH: window.innerHeight,
        lastOptionVisible: lastRect.bottom <= gridRect.bottom + 2,
      };
    `);
    if (
      mobilePopover.optionCount !== 17 ||
      mobilePopover.left < 0 ||
      mobilePopover.right > 390 ||
      mobilePopover.bottom > 568 ||
      !mobilePopover.lastOptionVisible
    ) {
      failures.push(
        `Mobile 390x568 popover check failed: ${JSON.stringify(mobilePopover)}`,
      );
    }

    // 3. Audit all 17 style presets via live popover clicking on /modules (1440x900)
    await cdp.setViewport(1440, 900, false);
    await cdp.navigate(`${BASE_URL}/modules`);
    const themeRows = [];
    for (const preset of PRESETS) {
      const info = await cdp.evalJson(`
        const trigger = document.querySelector('.style-picker__trigger');
        trigger.click();
        await tick();
        const opt = document.querySelector('.style-option .style-swatch[data-swatch="${preset.id}"]')?.closest('button');
        if (!opt) throw new Error('Missing option for ${preset.id}');
        opt.click();
        await tick();
        const de = document.documentElement;
        const shell = getComputedStyle(document.querySelector('.site-shell'));
        const header = getComputedStyle(document.querySelector('.site-header'));
        const surface = getComputedStyle(document.querySelector('.pm-surface'));
        const btn = getComputedStyle(document.querySelector('.button'));
        const h1 = getComputedStyle(document.querySelector('h1'));
        return {
          id: '${preset.id}',
          appliedStyle: de.dataset.wStyle,
          appliedTheme: de.dataset.wTheme,
          storedStyle: localStorage.getItem('w-frontend:style'),
          shellBgImg: shell.backgroundImage !== 'none' ? 'pattern/gradient' : 'flat',
          shellBg: shell.backgroundColor,
          headerBorder: header.borderBottom,
          headerBlur: header.backdropFilter,
          surfaceRadius: surface.borderRadius,
          surfaceShadow: surface.boxShadow !== 'none' ? surface.boxShadow.slice(0, 40) : 'none',
          surfaceBorderTop: surface.borderTop,
          surfaceBorderLeft: surface.borderLeft,
          surfaceBlur: surface.backdropFilter,
          btnRadius: btn.borderRadius,
          btnShadow: btn.boxShadow !== 'none' ? 'yes' : 'no',
          btnCase: btn.textTransform,
          h1Font: h1.fontFamily.split(',')[0].replace(/['"]/g, ''),
          h1Weight: h1.fontWeight,
          h1Case: h1.textTransform,
          overflowPx: Math.max(0, de.scrollWidth - window.innerWidth),
        };
      `);
      themeRows.push(info);
      if (info.appliedStyle !== preset.id) {
        failures.push(
          `Style ${preset.id} did not apply (got ${info.appliedStyle})`,
        );
      }
      if (preset.expectedTheme && info.appliedTheme !== preset.expectedTheme) {
        failures.push(
          `Style ${preset.id} expected theme ${preset.expectedTheme}, got ${info.appliedTheme}`,
        );
      }
      if (info.storedStyle !== preset.id) {
        failures.push(
          `Style ${preset.id} did not persist to localStorage (got ${info.storedStyle})`,
        );
      }
      if (info.overflowPx > 1) {
        failures.push(
          `Style ${preset.id} caused ${info.overflowPx}px overflow`,
        );
      }
    }

    // Check structural differentiation vs default & uniqueness across all 17 presets
    const def = themeRows.find((r) => r.id === 'default');
    const fingerprintSet = new Set();
    const diffSummary = [];
    for (const row of themeRows) {
      const fp = JSON.stringify([
        row.appliedTheme,
        row.shellBgImg,
        row.headerBorder,
        row.surfaceRadius,
        row.surfaceShadow,
        row.surfaceBorderTop,
        row.surfaceBorderLeft,
        row.surfaceBlur,
        row.btnRadius,
        row.btnShadow,
        row.btnCase,
        row.h1Font,
        row.h1Weight,
        row.h1Case,
      ]);
      if (fingerprintSet.has(fp)) {
        failures.push(
          `Duplicate structural fingerprint detected for ${row.id}`,
        );
      }
      fingerprintSet.add(fp);

      if (row.id !== 'default') {
        let nonColorDiffs = 0;
        if (row.shellBgImg !== def.shellBgImg) nonColorDiffs++;
        if (row.headerBorder !== def.headerBorder) nonColorDiffs++;
        if (row.surfaceRadius !== def.surfaceRadius) nonColorDiffs++;
        if (row.surfaceShadow !== def.surfaceShadow) nonColorDiffs++;
        if (
          row.surfaceBorderTop !== def.surfaceBorderTop ||
          row.surfaceBorderLeft !== def.surfaceBorderLeft
        )
          nonColorDiffs++;
        if (row.surfaceBlur !== def.surfaceBlur) nonColorDiffs++;
        if (
          row.btnRadius !== def.btnRadius ||
          row.btnShadow !== def.btnShadow ||
          row.btnCase !== def.btnCase
        )
          nonColorDiffs++;
        if (
          row.h1Font !== def.h1Font ||
          row.h1Weight !== def.h1Weight ||
          row.h1Case !== def.h1Case
        )
          nonColorDiffs++;

        diffSummary.push({
          id: row.id,
          theme: row.appliedTheme,
          nonColorDiffs,
          shell: row.shellBgImg,
          radius: row.surfaceRadius,
          btnRadius: row.btnRadius,
          font: row.h1Font,
        });
        if (nonColorDiffs < 2) {
          failures.push(
            `Style ${row.id} has too few non-color structural diffs (${nonColorDiffs})`,
          );
        }
      }
    }

    // 4. Audit manual theme override persistence + reload + re-select active style
    await cdp.navigate(`${BASE_URL}/modules?style=cyber`);
    const overrideCheck = await cdp.evalJson(`
      const themeBtn = document.querySelectorAll('.site-tools .tool-button')[1];
      themeBtn.click(); // cyber is dark -> toggle to light
      await tick();
      return {
        afterToggleTheme: document.documentElement.dataset.wTheme,
        storedTheme: localStorage.getItem('w-frontend:theme'),
      };
    `);
    await cdp.navigate(`${BASE_URL}/modules?style=cyber`);
    const afterReload = await cdp.evalJson(`
      const trigger = document.querySelector('.style-picker__trigger');
      trigger.click();
      await tick();
      document.querySelector('.style-option .style-swatch[data-swatch="cyber"]').closest('button').click();
      await tick();
      return {
        style: document.documentElement.dataset.wStyle,
        themeAfterReloadAndReselect: document.documentElement.dataset.wTheme,
        storedStyle: localStorage.getItem('w-frontend:style'),
      };
    `);
    if (
      overrideCheck.afterToggleTheme !== 'light' ||
      afterReload.style !== 'cyber' ||
      afterReload.themeAfterReloadAndReselect !== 'light' ||
      afterReload.storedStyle !== 'cyber'
    ) {
      failures.push(
        `Manual theme persistence / reselect check failed: ${JSON.stringify({ overrideCheck, afterReload })}`,
      );
    }

    // 5. Audit all 29 product modules on /modules (1440px + 390px)
    const moduleOverflows = [];
    for (const vp of [
      { name: 'desktop', w: 1440, h: 900, mobile: false },
      { name: 'mobile', w: 390, h: 844, mobile: true },
    ]) {
      await cdp.setViewport(vp.w, vp.h, vp.mobile);
      await cdp.navigate(`${BASE_URL}/modules`);
      const modResults = await cdp.evalJson(`
        const tabs = [...document.querySelectorAll('.pm-tab')];
        const results = [];
        for (const tab of tabs) {
          tab.click();
          await tick();
          const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          if (overflowPx > 1) {
            results.push({ label: tab.textContent?.trim() || '', overflowPx });
          }
        }
        return { count: tabs.length, overflows: results };
      `);
      if (modResults.count < 29) {
        failures.push(`Expected 29 module tabs, found ${modResults.count}`);
      }
      for (const item of modResults.overflows) {
        moduleOverflows.push({ viewport: vp.name, ...item });
        failures.push(
          `Module overflow (${vp.name}): ${item.label} -> ${item.overflowPx}px`,
        );
      }
    }

    if (cdp.errors.length > 0) {
      failures.push(`Console/Runtime errors: ${cdp.errors.join(' | ')}`);
    }

    console.log('\n=== 1. Route & Viewport Audit (1440px & 390px) ===');
    console.table(routeReport);
    console.log('\n=== 2. Mobile 390x568 Popover Bounds ===');
    console.log(mobilePopover);
    console.log(
      '\n=== 3. All 16 Non-Default Styles Structural Differentiation ===',
    );
    console.table(diffSummary);
    console.log('\n=== 4. Manual Override + Reload + Reselect Check ===');
    console.log({ overrideCheck, afterReload });
    console.log('\n=== 5. All 29 Modules Overflow Check (1440px & 390px) ===');
    console.log(
      moduleOverflows.length === 0
        ? '0 overflows across all 29 modules on desktop & mobile'
        : moduleOverflows,
    );
    console.log(`\nConsole/Page Errors: ${cdp.errors.length}`);
    console.log(
      `Unique Structural Fingerprints: ${fingerprintSet.size}/${PRESETS.length}`,
    );

    if (failures.length > 0) {
      console.error('\n❌ AUDIT FAILED:');
      for (const f of failures) console.error(`  - ${f}`);
      process.exitCode = 1;
    } else {
      console.log(
        '\n✅ ALL AUDITS PASSED (17/17 themes, 4/4 routes, desktop + mobile, 0 errors)',
      );
    }
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    if (ws) ws.close();
    if (browserCdp && targetId) {
      await browserCdp.send('Target.closeTarget', { targetId }).catch(() => {});
    }
    if (browserCdp && browserContextId) {
      await browserCdp
        .send('Target.disposeBrowserContext', { browserContextId })
        .catch(() => {});
    }
    if (browserWs) browserWs.close();
    stopPreviewAndTmp();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
