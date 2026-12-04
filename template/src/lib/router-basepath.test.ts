import { describe, expect, it } from 'vitest';
import { getRouterBasepath } from './router-basepath';

describe('getRouterBasepath', () => {
  it('keeps root deployments at the root path', () => {
    expect(getRouterBasepath('/')).toBe('/');
  });

  it('removes the trailing slash from a project-site base URL', () => {
    expect(getRouterBasepath('/w-frontend/')).toBe('/w-frontend');
  });
});
