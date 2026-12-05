import { lazy, useState } from 'react';
import type { Locale } from '../lib/preferences';
import { detectRuntimeCapabilities } from '../lib/telemetry';
import { LazyModuleShell } from './LazyModuleShell';

const LazyHardwareSerial = lazy(() => import('./HardwareSerialInner'));

export function HardwareStudioWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [loaded, setLoaded] = useState(false);
  const [largeHitTargets, setLargeHitTargets] = useState(false);
  const caps = detectRuntimeCapabilities();

  return (
    <section
      aria-label={
        zh
          ? '硬件烧录、演示录制与同传控制台'
          : 'Hardware Flasher, Recording & Dubbing'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? '硬件烧录、多轨录制与同传控制台'
              : 'Hardware Flasher, Capture & Dubbing'}
          </h1>
          <span
            className={`pm-badge ${caps.webserial ? 'pm-badge--ok' : 'pm-badge--warn'}`}
          >
            {caps.webserial
              ? 'WebSerial Ready'
              : zh
                ? '无 WebSerial · 降级支持'
                : 'No WebSerial · Fallback'}
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            aria-pressed={largeHitTargets}
            className="pm-pill"
            onClick={() => setLargeHitTargets((v) => !v)}
            type="button"
          >
            {zh ? '大命中区模式 (≥48px)' : 'Large Hit Targets (≥48px)'}
          </button>
          <button
            className="pm-btn pm-btn--primary"
            onClick={() => setLoaded(true)}
            type="button"
          >
            {loaded
              ? zh
                ? '硬件与同传台已加载'
                : 'Hardware Console Loaded'
              : zh
                ? '按需加载硬件与同传台'
                : 'Load Hardware & Dubbing'}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        {loaded ? (
          <LazyModuleShell
            locale={locale}
            title={{
              'zh-CN': 'WebSerial 烧录与多轨同传',
              en: 'WebSerial Flasher & Dubbing',
            }}
          >
            <LazyHardwareSerial
              largeHitTargets={largeHitTargets}
              locale={locale}
              webSerialSupported={caps.webserial}
            />
          </LazyModuleShell>
        ) : (
          <div className="pm-panel">
            <strong>
              {zh
                ? 'WebSerial 烧录向导、多轨录屏响度与同传台按需拆包'
                : 'WebSerial Flasher, Multi-Track Capture & Live Dubbing On Demand'}
            </strong>
            <p className="pm-mail-body">
              {zh
                ? '支持非键鼠虚拟指针大命中区适配与无 WebSerial 浏览器离线仿真降级。'
                : 'Supports pointer-free large hit-target accessibility mode and offline fallback when WebSerial is unavailable.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
