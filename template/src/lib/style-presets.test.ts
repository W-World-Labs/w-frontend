import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STYLE_PRESETS } from './preferences';

const stylePresetsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/style-presets.css'),
  'utf8',
);

const tokensCss = readFileSync(
  resolve(process.cwd(), 'src/styles/tokens.css'),
  'utf8',
);

const nonDefaultPresets = STYLE_PRESETS.filter(
  (preset) => preset.id !== 'default',
);

describe('global style presets structural coverage', () => {
  it('contains zero hardcoded hex colors in style-presets.css', () => {
    expect(stylePresetsCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it('defines swatch tokens and selector for every preset including default', () => {
    for (const preset of STYLE_PRESETS) {
      expect(tokensCss).toContain(`--w-swatch-${preset.id}:`);
      expect(stylePresetsCss).toContain(
        `.style-swatch[data-swatch='${preset.id}']`,
      );
    }
  });

  it('gives every non-default preset distinct shell, header, surface, and control rules', () => {
    expect(nonDefaultPresets).toHaveLength(16);

    for (const preset of nonDefaultPresets) {
      const prefix = `html[data-w-style='${preset.id}']`;
      expect(stylePresetsCss).toContain(`${prefix} .site-shell`);
      expect(stylePresetsCss).toContain(`${prefix} .site-header`);
      expect(stylePresetsCss).toContain(`${prefix} .panel`);
      expect(stylePresetsCss).toContain(`${prefix} .pm-surface`);
      expect(stylePresetsCss).toContain(`${prefix} .button`);
    }
  });

  it('gives every non-default preset complete radius (xs..pill) and font tokens in tokens.css', () => {
    const requiredTokens = [
      '--w-font-ui:',
      '--w-font-display:',
      '--w-radius-xs:',
      '--w-radius-sm:',
      '--w-radius-md:',
      '--w-radius-lg:',
      '--w-radius-xl:',
      '--w-radius-pill:',
    ];

    for (const preset of nonDefaultPresets) {
      const marker = `html[data-w-style='${preset.id}'] {`;
      const start = tokensCss.indexOf(marker);
      expect(start).toBeGreaterThan(-1);
      const end = tokensCss.indexOf('}', start);
      const block = tokensCss.slice(start, end);
      for (const token of requiredTokens) {
        expect(block, `${preset.id} missing ${token}`).toContain(token);
      }
    }
  });
});
