import { describe, expect, it } from 'vitest';
import { getChecklistProgress } from './progress';

describe('getChecklistProgress', () => {
  it('rounds the completed share to a whole percentage', () => {
    expect(getChecklistProgress(2, 3)).toBe(67);
  });

  it('returns zero for an empty checklist and clamps out-of-range values', () => {
    expect(getChecklistProgress(0, 0)).toBe(0);
    expect(getChecklistProgress(5, 3)).toBe(100);
    expect(getChecklistProgress(-1, 3)).toBe(0);
  });
});
