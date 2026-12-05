import { createFileRoute, Link, useRouterState } from '@tanstack/react-router';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Icon, type IconName } from '../components/Icon';
import { Panel } from '../components/Panel';
import {
  SegmentedControl,
  type SegmentedOption,
} from '../components/SegmentedControl';
import { StatusBadge, type StatusTone } from '../components/StatusBadge';
import { TextField } from '../components/TextField';
import {
  adminCopy,
  cycleMemberRole,
  filterAdminServices,
  initialAuditEntries,
  initialMembers,
  initialServices,
  kpiByRange,
  throughputByRange,
  toggleServicePause,
  validateInviteEmail,
  validateServiceName,
  type AdminMember,
  type AdminSection,
  type AdminService,
  type AuditSeverity,
  type ServiceStatus,
  type TimeRange,
} from '../lib/admin';
import { getPreservedSearch } from '../lib/preferences';
import { usePreferences } from '../lib/usePreferences';

export const Route = createFileRoute('/admin')({ component: AdminConsolePage });

const sectionOrder: readonly { id: AdminSection; icon: IconName }[] = [
  { id: 'overview', icon: 'layout' },
  { id: 'services', icon: 'server' },
  { id: 'members', icon: 'users' },
  { id: 'audit', icon: 'activity' },
];

const rangeOrder: readonly TimeRange[] = ['7d', '30d', '90d'];
const statusFilterOrder: readonly ('all' | ServiceStatus)[] = [
  'all',
  'healthy',
  'warning',
  'paused',
];

const serviceStatusTone: Record<ServiceStatus, StatusTone> = {
  healthy: 'success',
  warning: 'warning',
  paused: 'neutral',
};

const auditTone: Record<AuditSeverity, StatusTone> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
};

function AdminConsolePage() {
  const { locale } = usePreferences();
  const searchStr = useRouterState({
    select: (state) => state.location.searchStr,
  });
  const copy = adminCopy[locale];

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [services, setServices] = useState<AdminService[]>(initialServices);
  const [members, setMembers] = useState<AdminMember[]>(initialMembers);
  const [auditEntries, setAuditEntries] = useState(initialAuditEntries);

  const [statusFilter, setStatusFilter] = useState<'all' | ServiceStatus>(
    'all',
  );
  const [serviceQuery, setServiceQuery] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState(
    initialServices[0]?.id ?? '',
  );
  const [activeBarIndex, setActiveBarIndex] = useState<number>(11);
  const [copiedId, setCopiedId] = useState(false);

  const [isCreateServiceOpen, setIsCreateServiceOpen] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceRegion, setNewServiceRegion] = useState('ap-east-1');
  const [serviceError, setServiceError] = useState<
    'empty' | 'duplicate' | null
  >(null);

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteError, setInviteError] = useState<
    'invalid' | 'duplicate' | null
  >(null);

  const nextSeq = useRef(6);

  const filteredServices = useMemo(
    () => filterAdminServices(services, statusFilter, serviceQuery),
    [services, statusFilter, serviceQuery],
  );

  const selectedService =
    filteredServices.find((item) => item.id === selectedServiceId) ??
    filteredServices[0] ??
    null;

  const kpis = kpiByRange[timeRange];
  const chartPoints = throughputByRange[timeRange];
  const highlightedPoint =
    chartPoints[activeBarIndex] ?? chartPoints[chartPoints.length - 1];

  const rangeOptions: SegmentedOption<TimeRange>[] = rangeOrder.map((id) => ({
    id,
    label: copy.ranges[id],
  }));

  const statusOptions: SegmentedOption<'all' | ServiceStatus>[] =
    statusFilterOrder.map((id) => ({
      id,
      label: copy.statusFilters[id],
    }));

  const sectionCounts: Record<AdminSection, number> = {
    overview: kpis.length,
    services: services.length,
    members: members.length,
    audit: auditEntries.length,
  };

  function handleTogglePause(serviceId: string) {
    setServices((current) =>
      current.map((service) => {
        if (service.id !== serviceId) return service;
        const nextStatus = toggleServicePause(service.status);
        return {
          ...service,
          status: nextStatus,
          latencyMs:
            nextStatus === 'paused' ? 0 : Math.max(service.latencyMs, 38),
          requestsPerMin:
            nextStatus === 'paused'
              ? 0
              : Math.max(service.requestsPerMin, 3200),
          updatedAgo: { 'zh-CN': '刚刚', en: 'Just now' },
        };
      }),
    );
  }

  async function handleCopyId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  }

  function handleCreateService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const err = validateServiceName(
      newServiceName,
      services.map((s) => s.name),
    );
    if (err) {
      setServiceError(err);
      return;
    }

    const seq = String(nextSeq.current).padStart(2, '0');
    nextSeq.current += 1;
    const created: AdminService = {
      id: `svc-custom-${seq}`,
      name: newServiceName.trim(),
      region: newServiceRegion.trim() || 'ap-east-1',
      owner: 'Lin Wei',
      status: 'healthy',
      latencyMs: 36,
      requestsPerMin: 1240,
      cpuPercent: 18,
      memoryPercent: 32,
      version: 'v1.0.0',
      updatedAgo: { 'zh-CN': '刚刚', en: 'Just now' },
    };

    setServices((current) => [created, ...current]);
    setStatusFilter('all');
    setServiceQuery('');
    setSelectedServiceId(created.id);
    setAuditEntries((current) => [
      {
        id: `aud-${900 + nextSeq.current}`,
        timestamp: new Date().toTimeString().slice(0, 8),
        actor: 'lin.wei@w-world.dev',
        action: {
          'zh-CN': `注册新服务实例 ${created.name}`,
          en: `Registered new service ${created.name}`,
        },
        target: created.id,
        region: created.region,
        severity: 'success',
      },
      ...current,
    ]);
    setNewServiceName('');
    setServiceError(null);
    setIsCreateServiceOpen(false);
  }

  function handleInviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const err = validateInviteEmail(
      inviteEmail,
      members.map((m) => m.email),
    );
    if (err) {
      setInviteError(err);
      return;
    }

    const email = inviteEmail.trim();
    const namePart = email
      .split('@')[0]
      ?.replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const created: AdminMember = {
      id: `mem-${String(members.length + 1).padStart(2, '0')}`,
      name: namePart || email,
      email,
      role: 'member',
      team: { 'zh-CN': '产品工程', en: 'Product Engineering' },
      lastActive: { 'zh-CN': '已邀请', en: 'Invited' },
      mfaEnabled: false,
    };

    setMembers((current) => [created, ...current]);
    setInviteEmail('');
    setInviteError(null);
    setIsInviteOpen(false);
  }

  function handleCycleRole(memberId: string) {
    setMembers((current) =>
      current.map((member) =>
        member.id === memberId
          ? { ...member, role: cycleMemberRole(member.role) }
          : member,
      ),
    );
  }

  const showOverview = activeSection === 'overview';
  const showServices =
    activeSection === 'overview' || activeSection === 'services';
  const showMembers = activeSection === 'members';
  const showAudit = activeSection === 'audit';

  return (
    <main className="page-shell admin-page">
      <div className="admin-shell">
        <aside aria-label={copy.navLabel} className="admin-sidebar">
          <div className="admin-workspace-card">
            <span aria-hidden="true" className="workspace-identity__mark">
              W
            </span>
            <div className="admin-workspace-card__meta">
              <strong>{copy.workspaceName}</strong>
              <span>{copy.workspaceEnv}</span>
            </div>
          </div>

          <nav className="admin-nav">
            {sectionOrder.map(({ id, icon }) => {
              const active = activeSection === id;
              return (
                <button
                  aria-current={active ? 'page' : undefined}
                  className={`admin-nav__item ${active ? 'admin-nav__item--active' : ''}`.trim()}
                  key={id}
                  onClick={() => setActiveSection(id)}
                  type="button"
                >
                  <span className="admin-nav__label">
                    <Icon name={icon} />
                    <span>{copy.sections[id]}</span>
                  </span>
                  <span className="admin-nav__count tabular-nums">
                    {sectionCounts[id]}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="admin-sidebar__footer">
            <Link
              className="admin-settings-link"
              search={getPreservedSearch(searchStr)}
              to="/settings"
            >
              <Icon name="settings" />
              <span>{copy.settingsShortcut}</span>
            </Link>
          </div>
        </aside>

        <div className="admin-content">
          <header className="admin-topbar">
            <div className="admin-topbar__title">
              <div className="admin-topbar__row">
                <h1>{copy.sections[activeSection]}</h1>
                <StatusBadge tone="success">{copy.operational}</StatusBadge>
              </div>
              <p className="text-muted">{copy.workspaceEnv}</p>
            </div>

            <div className="admin-topbar__actions">
              {showOverview && (
                <SegmentedControl
                  id="admin-range"
                  label={copy.rangeLabel}
                  onChange={setTimeRange}
                  items={rangeOptions}
                  value={timeRange}
                />
              )}
              {showMembers ? (
                <Button
                  onClick={() => setIsInviteOpen((open) => !open)}
                  size="sm"
                  variant="primary"
                >
                  <Icon name="plus" />
                  <span>{copy.inviteMember}</span>
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    if (activeSection === 'audit') {
                      setActiveSection('services');
                    }
                    setIsCreateServiceOpen((open) => !open);
                  }}
                  size="sm"
                  variant="primary"
                >
                  <Icon name="plus" />
                  <span>{copy.newService}</span>
                </Button>
              )}
            </div>
          </header>

          {showOverview && (
            <>
              <section aria-label={copy.sections.overview} className="kpi-grid">
                {kpis.map((metric) => (
                  <article className="kpi-card" key={metric.id}>
                    <div className="kpi-card__head">
                      <span className="kpi-card__label">
                        {copy.kpiLabels[metric.id].label}
                      </span>
                      <StatusBadge
                        dot={false}
                        tone={metric.positive ? 'success' : 'warning'}
                      >
                        {metric.delta}
                      </StatusBadge>
                    </div>
                    <strong className="kpi-card__value tabular-nums">
                      {metric.value}
                    </strong>
                    <span className="kpi-card__hint">
                      {copy.kpiLabels[metric.id].hint}
                    </span>
                  </article>
                ))}
              </section>

              <Panel
                actions={
                  highlightedPoint && (
                    <div className="chart-peak-readout tabular-nums">
                      <span>{copy.chartPeak}</span>
                      <strong>
                        {highlightedPoint.label} ·{' '}
                        {highlightedPoint.requestsLabel}
                      </strong>
                    </div>
                  )
                }
                description={copy.chartSubtitle}
                title={copy.chartTitle}
              >
                <div className="throughput-chart" role="list">
                  {chartPoints.map((point, index) => {
                    const selected = index === activeBarIndex;
                    return (
                      <button
                        aria-label={`${point.label}: ${point.requestsLabel}`}
                        aria-pressed={selected}
                        className={`throughput-bar ${selected ? 'throughput-bar--active' : ''}`.trim()}
                        key={point.label}
                        onClick={() => setActiveBarIndex(index)}
                        onFocus={() => setActiveBarIndex(index)}
                        onMouseEnter={() => setActiveBarIndex(index)}
                        type="button"
                      >
                        <span className="throughput-bar__track">
                          <span
                            className="throughput-bar__fill"
                            style={{ height: `${point.value}%` }}
                          />
                        </span>
                        <span className="throughput-bar__label tabular-nums">
                          {point.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Panel>
            </>
          )}

          {showServices && (
            <div className="admin-master-detail">
              <Panel
                className="admin-table-panel"
                description={copy.servicesDesc}
                title={copy.servicesTitle}
              >
                {isCreateServiceOpen && (
                  <form
                    className="admin-inline-form"
                    noValidate
                    onSubmit={handleCreateService}
                  >
                    <div className="admin-inline-form__fields">
                      <TextField
                        error={
                          serviceError
                            ? copy.serviceErrors[serviceError]
                            : undefined
                        }
                        id="new-service-name"
                        label={copy.serviceNameLabel}
                        onChange={(e) => {
                          setNewServiceName(e.target.value);
                          setServiceError(null);
                        }}
                        placeholder={copy.serviceNamePlaceholder}
                        value={newServiceName}
                      />
                      <TextField
                        id="new-service-region"
                        label={copy.serviceRegionLabel}
                        onChange={(e) => setNewServiceRegion(e.target.value)}
                        value={newServiceRegion}
                      />
                    </div>
                    <div className="admin-inline-form__actions">
                      <Button size="sm" type="submit" variant="primary">
                        {copy.createConfirm}
                      </Button>
                      <Button
                        onClick={() => {
                          setIsCreateServiceOpen(false);
                          setServiceError(null);
                        }}
                        size="sm"
                        variant="ghost"
                      >
                        {copy.cancel}
                      </Button>
                    </div>
                  </form>
                )}

                <div className="admin-toolbar">
                  <div className="admin-toolbar__search">
                    <TextField
                      hideLabel
                      id="admin-service-search"
                      label={copy.searchServices}
                      leadingIcon={<Icon name="search" />}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      placeholder={copy.searchServices}
                      value={serviceQuery}
                    />
                  </div>
                  <SegmentedControl
                    id="admin-status-filter"
                    label={copy.statusFilterLabel}
                    onChange={setStatusFilter}
                    items={statusOptions}
                    value={statusFilter}
                  />
                </div>

                {filteredServices.length === 0 ? (
                  <EmptyState
                    actionLabel={copy.resetFilters}
                    description={copy.emptyServicesDesc}
                    icon="server"
                    onAction={() => {
                      setStatusFilter('all');
                      setServiceQuery('');
                    }}
                    title={copy.emptyServicesTitle}
                  />
                ) : (
                  <div
                    aria-label={copy.servicesTitle}
                    className="data-table-scroll"
                    role="region"
                    tabIndex={0}
                  >
                    <table className="data-table admin-table">
                      <thead>
                        <tr>
                          <th>{copy.columns.service}</th>
                          <th>{copy.columns.region}</th>
                          <th className="align-right">
                            {copy.columns.latency}
                          </th>
                          <th className="align-right">{copy.columns.rpm}</th>
                          <th>{copy.columns.status}</th>
                          <th className="align-right">{copy.columns.action}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredServices.map((service) => {
                          const isSelected = selectedService?.id === service.id;
                          return (
                            <tr
                              className={
                                isSelected ? 'admin-row--selected' : undefined
                              }
                              key={service.id}
                              onClick={() => setSelectedServiceId(service.id)}
                            >
                              <td>
                                <button
                                  className="admin-row-select"
                                  onClick={() =>
                                    setSelectedServiceId(service.id)
                                  }
                                  type="button"
                                >
                                  <strong>{service.name}</strong>
                                  <span className="mono-caption">
                                    {service.id}
                                  </span>
                                </button>
                              </td>
                              <td className="mono-caption">{service.region}</td>
                              <td className="align-right tabular-nums">
                                {service.latencyMs > 0
                                  ? `${service.latencyMs} ms`
                                  : '—'}
                              </td>
                              <td className="align-right tabular-nums">
                                {service.requestsPerMin > 0
                                  ? service.requestsPerMin.toLocaleString()
                                  : '—'}
                              </td>
                              <td>
                                <StatusBadge
                                  tone={serviceStatusTone[service.status]}
                                >
                                  {copy.statusNames[service.status]}
                                </StatusBadge>
                              </td>
                              <td className="align-right">
                                <Button
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleTogglePause(service.id);
                                  }}
                                  size="sm"
                                  variant="ghost"
                                >
                                  {service.status === 'paused'
                                    ? copy.resume
                                    : copy.pause}
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Panel>

              <Panel
                className="admin-inspector"
                title={copy.inspectorTitle}
                variant="elevated"
              >
                {selectedService ? (
                  <div className="admin-inspector__body">
                    <div className="admin-inspector__head">
                      <div>
                        <h3>{selectedService.name}</h3>
                        <p className="mono-caption">{selectedService.id}</p>
                      </div>
                      <StatusBadge
                        tone={serviceStatusTone[selectedService.status]}
                      >
                        {copy.statusNames[selectedService.status]}
                      </StatusBadge>
                    </div>

                    <dl className="inspector-meta">
                      <div>
                        <dt>{copy.ownerLabel}</dt>
                        <dd>{selectedService.owner}</dd>
                      </div>
                      <div>
                        <dt>{copy.versionLabel}</dt>
                        <dd className="mono-caption">
                          {selectedService.version}
                        </dd>
                      </div>
                      <div>
                        <dt>{copy.updatedLabel}</dt>
                        <dd>{selectedService.updatedAgo[locale]}</dd>
                      </div>
                    </dl>

                    <div className="meter-group">
                      <div className="meter-row">
                        <div className="meter-row__head">
                          <span>{copy.cpuLabel}</span>
                          <strong className="tabular-nums">
                            {selectedService.cpuPercent}%
                          </strong>
                        </div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            data-warn={selectedService.cpuPercent >= 75}
                            style={{ width: `${selectedService.cpuPercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="meter-row">
                        <div className="meter-row__head">
                          <span>{copy.memoryLabel}</span>
                          <strong className="tabular-nums">
                            {selectedService.memoryPercent}%
                          </strong>
                        </div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            data-warn={selectedService.memoryPercent >= 75}
                            style={{
                              width: `${selectedService.memoryPercent}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="admin-inspector__actions">
                      <Button
                        onClick={() => handleTogglePause(selectedService.id)}
                        size="sm"
                        variant="primary"
                      >
                        {selectedService.status === 'paused'
                          ? copy.resume
                          : copy.pause}
                      </Button>
                      <Button
                        onClick={() => handleCopyId(selectedService.id)}
                        size="sm"
                        variant="secondary"
                      >
                        <Icon name={copiedId ? 'check' : 'copy'} />
                        <span>{copiedId ? copy.copied : copy.copyId}</span>
                      </Button>
                      <Link
                        className="button button--ghost button--sm"
                        search={getPreservedSearch(searchStr)}
                        to="/settings"
                      >
                        <span className="button__content">
                          {copy.openSettings}
                        </span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted">{copy.inspectorEmpty}</p>
                )}
              </Panel>
            </div>
          )}

          {showMembers && (
            <Panel description={copy.membersDesc} title={copy.membersTitle}>
              {isInviteOpen && (
                <form
                  className="admin-inline-form"
                  noValidate
                  onSubmit={handleInviteMember}
                >
                  <div className="admin-inline-form__fields">
                    <TextField
                      error={
                        inviteError ? copy.inviteErrors[inviteError] : undefined
                      }
                      id="invite-member-email"
                      label={copy.inviteEmailLabel}
                      onChange={(e) => {
                        setInviteEmail(e.target.value);
                        setInviteError(null);
                      }}
                      placeholder={copy.inviteEmailPlaceholder}
                      type="email"
                      value={inviteEmail}
                    />
                  </div>
                  <div className="admin-inline-form__actions">
                    <Button size="sm" type="submit" variant="primary">
                      {copy.inviteConfirm}
                    </Button>
                    <Button
                      onClick={() => {
                        setIsInviteOpen(false);
                        setInviteError(null);
                      }}
                      size="sm"
                      variant="ghost"
                    >
                      {copy.cancel}
                    </Button>
                  </div>
                </form>
              )}

              <div
                aria-label={copy.membersTitle}
                className="data-table-scroll"
                role="region"
                tabIndex={0}
              >
                <table className="data-table admin-table">
                  <thead>
                    <tr>
                      <th>{copy.memberColumns.member}</th>
                      <th>{copy.memberColumns.team}</th>
                      <th>{copy.memberColumns.role}</th>
                      <th>{copy.memberColumns.mfa}</th>
                      <th>{copy.memberColumns.lastActive}</th>
                      <th className="align-right">
                        {copy.memberColumns.action}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member) => (
                      <tr key={member.id}>
                        <td>
                          <div className="member-cell">
                            <strong>{member.name}</strong>
                            <span className="mono-caption">{member.email}</span>
                          </div>
                        </td>
                        <td>{member.team[locale]}</td>
                        <td>
                          <StatusBadge
                            dot={false}
                            tone={
                              member.role === 'owner'
                                ? 'info'
                                : member.role === 'admin'
                                  ? 'success'
                                  : 'neutral'
                            }
                          >
                            {copy.roleNames[member.role]}
                          </StatusBadge>
                        </td>
                        <td>
                          <StatusBadge
                            tone={member.mfaEnabled ? 'success' : 'warning'}
                          >
                            {member.mfaEnabled ? copy.mfaOn : copy.mfaOff}
                          </StatusBadge>
                        </td>
                        <td className="text-muted">
                          {member.lastActive[locale]}
                        </td>
                        <td className="align-right">
                          {member.role === 'owner' ? (
                            <span className="text-muted">
                              {copy.ownerLocked}
                            </span>
                          ) : (
                            <Button
                              onClick={() => handleCycleRole(member.id)}
                              size="sm"
                              variant="secondary"
                            >
                              {copy.cycleRole}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {showAudit && (
            <Panel description={copy.auditDesc} title={copy.auditTitle}>
              <ul className="audit-list">
                {auditEntries.map((entry) => (
                  <li className="audit-row" key={entry.id}>
                    <div className="audit-row__main">
                      <StatusBadge tone={auditTone[entry.severity]}>
                        {copy.auditSeverity[entry.severity]}
                      </StatusBadge>
                      <div>
                        <p className="audit-row__action">
                          {entry.action[locale]}
                        </p>
                        <p className="mono-caption">
                          {entry.actor} · {entry.target} · {entry.region}
                        </p>
                      </div>
                    </div>
                    <time className="mono-caption tabular-nums">
                      {entry.timestamp}
                    </time>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </main>
  );
}
