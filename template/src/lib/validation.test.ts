import { describe, expect, it } from 'vitest';
import { isValidEmail } from './validation';

describe('isValidEmail', () => {
  it('accepts a dotted email domain', () => {
    expect(isValidEmail('designer+team@example.co.uk')).toBe(true);
  });

  it('rejects empty domain labels', () => {
    expect(isValidEmail('name@example..com')).toBe(false);
  });
});
