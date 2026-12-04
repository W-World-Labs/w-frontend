import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TextField } from './TextField';

describe('TextField', () => {
  it('merges custom classes with the control class and preserves error state', () => {
    const html = renderToStaticMarkup(
      createElement(TextField, {
        className: 'search-field',
        error: 'Invalid email',
        label: 'Email',
        type: 'email',
      }),
    );

    expect(html).toContain('class="text-field__control search-field"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('role="alert"');
  });

  it('preserves the success class on the input control', () => {
    const html = renderToStaticMarkup(
      createElement(TextField, {
        className: 'text-field--success',
        label: 'Email',
      }),
    );

    expect(html).toContain('class="text-field__control text-field--success"');
  });
});
