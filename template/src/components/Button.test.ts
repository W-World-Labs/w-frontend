import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('keeps icons and labels inside the aligned content wrapper', () => {
    const html = renderToStaticMarkup(
      createElement(
        Button,
        null,
        createElement('svg', { className: 'icon' }),
        'New project',
      ),
    );
    const content = html.match(
      /<span class="button__content">(.*?)<\/span>/,
    )?.[1];

    expect(content).toContain('class="icon"');
    expect(content).toContain('New project');
  });

  it('keeps loading content inside the same aligned wrapper', () => {
    const html = renderToStaticMarkup(
      createElement(Button, { loading: true, loadingLabel: 'Creating' }),
    );

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('class="button__spinner"');
    expect(html).toContain('<span class="button__content">Creating</span>');
  });
});
