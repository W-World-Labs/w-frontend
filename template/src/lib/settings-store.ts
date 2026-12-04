export type DensityPreference = 'comfortable' | 'compact';

export type WorkspaceSettings = {
  orgName: string;
  orgSlug: string;
  contactEmail: string;
  density: DensityPreference;
  enforceSso: boolean;
  requireMfa: boolean;
  latencyAlerts: boolean;
};

export const defaultWorkspaceSettings: WorkspaceSettings = {
  orgName: 'W-World-Labs',
  orgSlug: 'w-world-labs',
  contactEmail: 'ops@w-world.dev',
  density: 'comfortable',
  enforceSso: true,
  requireMfa: true,
  latencyAlerts: true,
};

export const workspaceSettingsStorageKey = 'w-frontend:workspace-settings';
let memorySettings: WorkspaceSettings | null = null;
let storageWriteFailed = false;

export function applyTableDensity(density: DensityPreference): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.wDensity = density;
  }
}

export function loadWorkspaceSettings(): WorkspaceSettings {
  if (storageWriteFailed && memorySettings) {
    return { ...memorySettings };
  }

  try {
    const raw = window.localStorage.getItem(workspaceSettingsStorageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WorkspaceSettings>;
      const merged: WorkspaceSettings = {
        ...defaultWorkspaceSettings,
        ...parsed,
        density: parsed.density === 'compact' ? 'compact' : 'comfortable',
      };
      memorySettings = merged;
      return { ...merged };
    }
    return { ...defaultWorkspaceSettings };
  } catch {
    if (memorySettings) {
      return { ...memorySettings };
    }
    return { ...defaultWorkspaceSettings };
  }
}

export function saveWorkspaceSettings(settings: WorkspaceSettings): void {
  memorySettings = { ...settings };
  applyTableDensity(settings.density);
  try {
    window.localStorage.setItem(
      workspaceSettingsStorageKey,
      JSON.stringify(settings),
    );
    storageWriteFailed = false;
  } catch {
    storageWriteFailed = true;
  }
}

export function resetWorkspaceSettings(): WorkspaceSettings {
  memorySettings = { ...defaultWorkspaceSettings };
  applyTableDensity(defaultWorkspaceSettings.density);
  try {
    window.localStorage.removeItem(workspaceSettingsStorageKey);
    storageWriteFailed = false;
  } catch {
    storageWriteFailed = true;
  }
  return { ...defaultWorkspaceSettings };
}
