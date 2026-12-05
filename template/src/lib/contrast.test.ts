import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { STYLE_PRESETS } from './preferences';

const tokensCss = readFileSync(
  new URL('../styles/tokens.css', import.meta.url),
  'utf8',
);

function readColorTokens(block: string): Record<string, string> {
  return Object.fromEntries(
    [...block.matchAll(/(--w-color-[\w-]+):\s*(#[\da-f]{6})/gi)].map(
      ([, name, value]) => [name!, value!],
    ),
  );
}

const lightBlock = tokensCss.match(/:root\s*\{([^}]+)\}/s)?.[1];
const darkBlock = tokensCss.match(
  /html\[data-w-theme=["']dark["']\]\s*\{([^}]+)\}/s,
)?.[1];

if (!lightBlock || !darkBlock) {
  throw new Error('Both light and dark color token blocks are required');
}

const palettes = {
  light: readColorTokens(lightBlock),
  dark: readColorTokens(darkBlock),
};

const textPairs = [
  ['--w-color-text', '--w-color-canvas'],
  ['--w-color-text', '--w-color-surface-subtle'],
  ['--w-color-text', '--w-color-surface'],
  ['--w-color-text', '--w-color-surface-muted'],
  ['--w-color-text', '--w-color-surface-raised'],
  ['--w-color-text', '--w-color-accent-soft'],
  ['--w-color-muted', '--w-color-canvas'],
  ['--w-color-muted', '--w-color-surface-subtle'],
  ['--w-color-muted', '--w-color-surface'],
  ['--w-color-muted', '--w-color-surface-muted'],
  ['--w-color-muted', '--w-color-surface-raised'],
  ['--w-color-accent', '--w-color-canvas'],
  ['--w-color-accent', '--w-color-surface-subtle'],
  ['--w-color-accent', '--w-color-surface'],
  ['--w-color-accent', '--w-color-surface-muted'],
  ['--w-color-accent', '--w-color-surface-raised'],
  ['--w-color-accent', '--w-color-accent-soft'],
  ['--w-color-on-action', '--w-color-action'],
  ['--w-color-on-action', '--w-color-action-hover'],
  ['--w-color-on-action', '--w-color-action-pressed'],
  ['--w-color-danger', '--w-color-canvas'],
  ['--w-color-danger', '--w-color-surface'],
  ['--w-color-danger', '--w-color-danger-soft'],
  ['--w-color-success', '--w-color-surface'],
  ['--w-color-success', '--w-color-success-soft'],
  ['--w-color-warning', '--w-color-surface'],
  ['--w-color-warning', '--w-color-warning-soft'],
];

describe('W-Frontend theme text contrast', () => {
  for (const [theme, palette] of Object.entries(palettes)) {
    for (const [foreground, background] of textPairs) {
      it(`${theme}: ${foreground} on ${background} meets 4.5:1`, () => {
        expect(palette[foreground]).toBeDefined();
        expect(palette[background]).toBeDefined();
        expect(
          contrastRatio(palette[foreground]!, palette[background]!),
        ).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  const presetIds = STYLE_PRESETS.filter((p) => p.id !== 'default').map(
    (p) => p.id,
  );

  for (const presetId of presetIds) {
    for (const mode of ['light', 'dark'] as const) {
      const pattern =
        mode === 'light'
          ? new RegExp(
              `html\\[data-w-style=["']${presetId}["']\\]\\s*\\{([^}]+)\\}`,
              's',
            )
          : new RegExp(
              `html\\[data-w-theme=["']dark["']\\]\\[data-w-style=["']${presetId}["']\\]\\s*\\{([^}]+)\\}`,
              's',
            );
      const block = tokensCss.match(pattern)?.[1];

      it(`${presetId} (${mode}): meets 4.5:1 contrast for core token pairs`, () => {
        expect(block).toBeDefined();
        const merged = { ...palettes[mode], ...readColorTokens(block!) };
        for (const [foreground, background] of textPairs) {
          expect(
            contrastRatio(merged[foreground]!, merged[background]!),
            `${presetId} (${mode}) ${foreground} on ${background}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      });
    }
  }
});
