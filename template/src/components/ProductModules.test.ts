import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PreferencesContext } from '../lib/usePreferences';
import { ProductModulesPage } from '../routes/modules';

function renderWithLocale(locale: 'zh-CN' | 'en') {
  return renderToStaticMarkup(
    createElement(
      PreferencesContext.Provider,
      {
        value: {
          theme: 'light',
          locale,
          toggleTheme: () => {},
          toggleLocale: () => {},
        },
      },
      createElement(ProductModulesPage),
    ),
  );
}

describe('ProductModulesPage', () => {
  it('renders all 6 product module tabs in Simplified Chinese', () => {
    const html = renderWithLocale('zh-CN');

    expect(html).toContain('AI 对话台');
    expect(html).toContain('三栏收件箱');
    expect(html).toContain('迭代看板');
    expect(html).toContain('套餐与用量');
    expect(html).toContain('媒体处理台');
    expect(html).toContain('登录与 ⌘K');
    expect(html).toContain('GPT-5');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('上传文件');
    expect(html).toContain('edge-baseline.csv');
    expect(html).toContain('参考来源');
    expect(html).toContain('复制代码');
    expect(html).toContain('已完成思考');
  });

  it('renders all 6 product module tabs in English', () => {
    const html = renderWithLocale('en');

    expect(html).toContain('AI Copilot');
    expect(html).toContain('Split Inbox');
    expect(html).toContain('Sprint Kanban');
    expect(html).toContain('Billing &amp; Usage');
    expect(html).toContain('Media Studio');
    expect(html).toContain('Auth &amp; ⌘K');
  });
});
