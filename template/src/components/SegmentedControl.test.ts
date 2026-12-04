import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SegmentedControl } from './SegmentedControl';

describe('SegmentedControl', () => {
  it('renders an accessible radiogroup with the active option checked', () => {
    const html = renderToStaticMarkup(
      createElement(SegmentedControl, {
        id: 'density',
        label: 'Density',
        items: [
          { id: 'standard', label: 'Standard' },
          { id: 'compact', label: 'Compact' },
        ],
        value: 'compact',
        onChange: () => {},
      }),
    );

    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('aria-checked="false"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain('tabindex="0"');
  });
});
