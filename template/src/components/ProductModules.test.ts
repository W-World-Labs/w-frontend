import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PreferencesProvider } from '../lib/PreferencesContext';
import { ProductModulesPage } from '../routes/modules';

describe('ProductModulesPage', () => {
  it('renders all 6 product module tabs and the default AI Copilot workspace', () => {
    const html = renderToStaticMarkup(
      createElement(
        PreferencesProvider,
        null,
        createElement(ProductModulesPage),
      ),
    );

    expect(html).toContain('AI 对话台');
    expect(html).toContain('三栏收件箱');
    expect(html).toContain('迭代看板');
    expect(html).toContain('套餐与用量');
    expect(html).toContain('媒体处理台');
    expect(html).toContain('登录与 ⌘K');
    expect(html).toContain('GPT-5');
    expect(html).toContain('aria-pressed="true"');
  });
});
