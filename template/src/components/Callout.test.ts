import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Callout } from './Callout';

describe('Callout', () => {
  it('renders tone attribute, title, and note role', () => {
    const html = renderToStaticMarkup(
      createElement(Callout, {
        tone: 'success',
        title: 'Verified',
        children: 'All contrast checks passed.',
      }),
    );

    expect(html).toContain('data-tone="success"');
    expect(html).toContain('role="note"');
    expect(html).toContain('Verified');
    expect(html).toContain('All contrast checks passed.');
  });
});
