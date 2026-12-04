import { describe, expect, it } from 'vitest';
import {
  filterProjects,
  nextProjectStatus,
  validateProjectName,
  type ProjectRecord,
} from './workspace';

const projects: ProjectRecord[] = [
  {
    id: 1,
    code: 'WDS-01',
    name: 'W Design System',
    description: 'design',
    status: 'active',
    updated: 'today',
    starred: true,
    recent: true,
  },
  {
    id: 2,
    code: 'WCP-02',
    name: 'Customer Portal',
    description: 'portal',
    status: 'review',
    updated: 'yesterday',
    starred: false,
    recent: true,
  },
  {
    id: 3,
    code: 'WFN-03',
    name: 'Field Notes',
    description: 'notes',
    status: 'draft',
    updated: 'yesterday',
    starred: true,
    recent: false,
  },
];

describe('filterProjects', () => {
  it('filters views and case-insensitive project names or codes', () => {
    expect(filterProjects(projects, 'all', '')).toHaveLength(3);
    expect(filterProjects(projects, 'recent', '').map(({ id }) => id)).toEqual([
      1, 2,
    ]);
    expect(filterProjects(projects, 'starred', '').map(({ id }) => id)).toEqual(
      [1, 3],
    );
    expect(
      filterProjects(projects, 'all', 'customer').map(({ id }) => id),
    ).toEqual([2]);
    expect(
      filterProjects(projects, 'all', 'wfn-03').map(({ id }) => id),
    ).toEqual([3]);
  });
});

describe('nextProjectStatus', () => {
  it('cycles draft -> review -> active -> draft', () => {
    expect(nextProjectStatus('draft')).toBe('review');
    expect(nextProjectStatus('review')).toBe('active');
    expect(nextProjectStatus('active')).toBe('draft');
  });
});

describe('validateProjectName', () => {
  it('rejects empty, short, long and duplicate names', () => {
    expect(validateProjectName('  ', [])).toBe('required');
    expect(validateProjectName('W', [])).toBe('tooShort');
    expect(validateProjectName('a'.repeat(49), [])).toBe('tooLong');
    expect(validateProjectName(' customer portal ', ['Customer Portal'])).toBe(
      'duplicate',
    );
  });

  it('accepts a trimmed name that is within the allowed length', () => {
    expect(validateProjectName('  New workspace  ', ['Customer Portal'])).toBe(
      null,
    );
  });

  it('counts Unicode code points without truncating supplementary characters', () => {
    expect(validateProjectName('😀'.repeat(48), [])).toBeNull();
    expect(validateProjectName('😀'.repeat(49), [])).toBe('tooLong');
  });
});
