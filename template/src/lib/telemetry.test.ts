import { describe, expect, it } from 'vitest';
import { createTelemetryAdapter, sanitizeTelemetryPayload } from './telemetry';

describe('fail-safe telemetry adapter', () => {
  it('redacts sensitive credential and token keys recursively', () => {
    const sanitized = sanitizeTelemetryPayload({
      route: '/modules',
      apiKey: 'secret-value',
      nested: {
        authorization: 'Bearer abc',
        count: 3,
      },
    });
    expect(sanitized).toEqual({
      route: '/modules',
      apiKey: '[REDACTED]',
      nested: {
        authorization: '[REDACTED]',
        count: 3,
      },
    });
  });

  it('degrades gracefully without throwing when transport fails', () => {
    const adapter = createTelemetryAdapter({
      transport: () => {
        throw new Error('network blocked');
      },
    });
    expect(adapter.emit('module.view', { module: 'm1' })).toBe(false);
    expect(adapter.getStatus()).toBe('degraded');
    expect(adapter.getSentCount()).toBe(0);
  });

  it('suppresses emission cleanly when disabled', () => {
    const seen: string[] = [];
    const adapter = createTelemetryAdapter({
      enabled: false,
      transport: (evt) => seen.push(evt.name),
    });
    expect(adapter.emit('module.view')).toBe(false);
    expect(adapter.getStatus()).toBe('disabled');
    expect(seen).toEqual([]);

    adapter.setEnabled(true);
    expect(adapter.emit('module.view', { token: 'x' })).toBe(true);
    expect(adapter.getStatus()).toBe('active');
    expect(adapter.getSentCount()).toBe(1);
  });
});
