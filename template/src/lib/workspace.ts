export type ProjectView = 'all' | 'recent' | 'starred';
export type ProjectStatus = 'active' | 'review' | 'draft';
export type ProjectDescription = 'design' | 'portal' | 'notes' | 'local';
export type ProjectUpdated = 'justNow' | 'today' | 'yesterday';
export type ProjectNameError =
  'required' | 'tooShort' | 'tooLong' | 'duplicate';

export type ProjectRecord = {
  id: number;
  code: string;
  name: string;
  description: ProjectDescription;
  status: ProjectStatus;
  updated: ProjectUpdated;
  starred: boolean;
  recent: boolean;
};

const statusCycle: Record<ProjectStatus, ProjectStatus> = {
  draft: 'review',
  review: 'active',
  active: 'draft',
};

export function nextProjectStatus(status: ProjectStatus): ProjectStatus {
  return statusCycle[status];
}

export function filterProjects(
  projects: readonly ProjectRecord[],
  view: ProjectView,
  query: string,
): ProjectRecord[] {
  const normalizedQuery = query.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesView =
      view === 'all' ||
      (view === 'recent' && project.recent) ||
      (view === 'starred' && project.starred);
    const matchesQuery =
      project.name.toLowerCase().includes(normalizedQuery) ||
      project.code.toLowerCase().includes(normalizedQuery);

    return matchesView && matchesQuery;
  });
}

export function validateProjectName(
  value: string,
  existingNames: readonly string[],
): ProjectNameError | null {
  const name = value.trim();
  const characterCount = Array.from(name).length;

  if (characterCount === 0) {
    return 'required';
  }

  if (characterCount < 2) {
    return 'tooShort';
  }

  if (characterCount > 48) {
    return 'tooLong';
  }

  if (
    existingNames.some(
      (existing) => existing.trim().toLowerCase() === name.toLowerCase(),
    )
  ) {
    return 'duplicate';
  }

  return null;
}
