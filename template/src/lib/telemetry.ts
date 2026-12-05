export type TelemetryStatus = 'active' | 'degraded' | 'disabled';

export interface TelemetryEvent {
  name: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

const SENSITIVE_KEY_PATTERN =
  /(token|secret|password|passwd|apikey|api_key|authorization|cookie|credential|private_key)/i;

export function sanitizeTelemetryPayload(
  payload: Record<string, unknown>,
): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      clean[key] = '[REDACTED]';
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      clean[key] = sanitizeTelemetryPayload(value as Record<string, unknown>);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export interface TelemetryAdapter {
  emit: (name: string, payload?: Record<string, unknown>) => boolean;
  getStatus: () => TelemetryStatus;
  getSentCount: () => number;
  setEnabled: (enabled: boolean) => void;
}

export function createTelemetryAdapter(options?: {
  enabled?: boolean;
  transport?: (event: TelemetryEvent) => void;
}): TelemetryAdapter {
  let enabled = options?.enabled ?? true;
  let status: TelemetryStatus = enabled ? 'active' : 'disabled';
  let sentCount = 0;

  return {
    emit(name: string, payload: Record<string, unknown> = {}): boolean {
      if (!enabled) {
        status = 'disabled';
        return false;
      }
      const event: TelemetryEvent = {
        name,
        timestamp: new Date().toISOString(),
        payload: sanitizeTelemetryPayload(payload),
      };
      try {
        options?.transport?.(event);
        sentCount += 1;
        status = 'active';
        return true;
      } catch {
        status = 'degraded';
        return false;
      }
    },
    getStatus: () => status,
    getSentCount: () => sentCount,
    setEnabled(next: boolean) {
      enabled = next;
      status = next ? 'active' : 'disabled';
    },
  };
}

export interface RuntimeCapabilities {
  webgl: boolean;
  webserial: boolean;
  reducedMotion: boolean;
}

export function detectRuntimeCapabilities(): RuntimeCapabilities {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { webgl: true, webserial: false, reducedMotion: false };
  }
  let webgl: boolean;
  try {
    const canvas = document.createElement('canvas');
    webgl = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    webgl = false;
  }
  const webserial = typeof navigator !== 'undefined' && 'serial' in navigator;
  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { webgl, webserial, reducedMotion };
}
