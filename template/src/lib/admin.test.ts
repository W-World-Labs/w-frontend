import { describe, expect, it } from 'vitest';
import {
  cycleMemberRole,
  filterAdminServices,
  initialServices,
  kpiByRange,
  toggleServicePause,
  validateInviteEmail,
  validateServiceName,
} from './admin';

describe('admin console domain helpers', () => {
  it('filters services by status and case-insensitive search query', () => {
    expect(filterAdminServices(initialServices, 'warning', '')).toHaveLength(1);
    expect(filterAdminServices(initialServices, 'all', 'ap-east')).toHaveLength(
      1,
    );
    expect(
      filterAdminServices(initialServices, 'healthy', 'maya'),
    ).toHaveLength(1);
    expect(
      filterAdminServices(initialServices, 'paused', 'gateway'),
    ).toHaveLength(0);
  });

  it('toggles service pause state cleanly', () => {
    expect(toggleServicePause('healthy')).toBe('paused');
    expect(toggleServicePause('warning')).toBe('paused');
    expect(toggleServicePause('paused')).toBe('healthy');
  });

  it('cycles non-owner member roles while keeping owner protected', () => {
    expect(cycleMemberRole('owner')).toBe('owner');
    expect(cycleMemberRole('admin')).toBe('member');
    expect(cycleMemberRole('member')).toBe('viewer');
    expect(cycleMemberRole('viewer')).toBe('admin');
  });

  it('validates new service names and member invite emails', () => {
    expect(validateServiceName('   ', ['Edge API Gateway'])).toBe('empty');
    expect(validateServiceName('edge api gateway', ['Edge API Gateway'])).toBe(
      'duplicate',
    );
    expect(validateServiceName('Billing Worker', ['Edge API Gateway'])).toBe(
      null,
    );

    expect(validateInviteEmail('not-an-email', [])).toBe('invalid');
    expect(
      validateInviteEmail('lin.wei@w-world.dev', ['lin.wei@w-world.dev']),
    ).toBe('duplicate');
    expect(
      validateInviteEmail('new.dev@w-world.dev', ['lin.wei@w-world.dev']),
    ).toBe(null);
  });

  it('provides four KPI metrics for each reporting range', () => {
    expect(kpiByRange['7d']).toHaveLength(4);
    expect(kpiByRange['30d']).toHaveLength(4);
    expect(kpiByRange['90d']).toHaveLength(4);
  });
});
