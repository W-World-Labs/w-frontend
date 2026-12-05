import { useState } from 'react';
import type { Locale } from '../lib/preferences';

type GovTab = 'oauth' | 'licenses' | 'dns' | 'catalog';

interface OAuthApp {
  id: string;
  name: string;
  callback: string;
  pkce: boolean;
  active: boolean;
}

interface LicenseBatch {
  id: string;
  seats: number;
  used: number;
  bucket: '<30d' | '30-90d' | '>90d';
  revoked: boolean;
}

interface DnsRecord {
  id: string;
  host: string;
  type: 'A' | 'CNAME' | 'TXT';
  target: string;
  weight: number;
  healthy: boolean;
}

const workspaces = [
  { id: 'ws-core', name: 'Core Platform (core.example.invalid)' },
  { id: 'ws-ops', name: 'Edge Operations (ops.example.invalid)' },
  { id: 'ws-lab', name: 'Research Sandbox (lab.example.invalid)' },
];

const initialOAuth: OAuthApp[] = [
  {
    id: 'oa-1',
    name: 'Console Web Client',
    callback: 'https://console.example.invalid/auth/callback',
    pkce: true,
    active: true,
  },
  {
    id: 'oa-2',
    name: 'CLI Device Flow',
    callback: 'https://cli.example.invalid/oauth/device',
    pkce: true,
    active: true,
  },
];

const initialBatches: LicenseBatch[] = [
  { id: 'LIC-2026-01', seats: 50, used: 46, bucket: '<30d', revoked: false },
  { id: 'LIC-2026-02', seats: 120, used: 88, bucket: '30-90d', revoked: false },
  { id: 'LIC-2026-03', seats: 200, used: 112, bucket: '>90d', revoked: false },
];

const initialDns: DnsRecord[] = [
  {
    id: 'd1',
    host: 'api.example.invalid',
    type: 'CNAME',
    target: 'edge-ap.example.invalid',
    weight: 60,
    healthy: true,
  },
  {
    id: 'd2',
    host: 'api.example.invalid',
    type: 'CNAME',
    target: 'edge-eu.example.invalid',
    weight: 40,
    healthy: true,
  },
  {
    id: 'd3',
    host: '_verify.example.invalid',
    type: 'TXT',
    target: 'w-verify=synthetic-demo-01',
    weight: 100,
    healthy: true,
  },
];

const archCatalog = [
  {
    layer: 'Edge',
    service: 'gateway-proxy',
    route: 'https://api.example.invalid/*',
    port: '443',
    status: 'healthy',
  },
  {
    layer: 'Identity',
    service: 'auth-broker',
    route: 'https://auth.example.invalid/oauth',
    port: '8443',
    status: 'healthy',
  },
  {
    layer: 'Data',
    service: 'telemetry-ingest',
    route: 'https://ingest.example.invalid/v1',
    port: '8080',
    status: 'degraded',
  },
];

interface WorkspaceGovState {
  oauthApps: OAuthApp[];
  batches: LicenseBatch[];
  dnsRecords: DnsRecord[];
  nextBatchSeq: number;
}

const initialWorkspaceState: Record<string, WorkspaceGovState> = {
  'ws-core': {
    oauthApps: initialOAuth,
    batches: initialBatches,
    dnsRecords: initialDns,
    nextBatchSeq: 4,
  },
  'ws-ops': {
    oauthApps: [
      {
        id: 'oa-ops-1',
        name: 'Ops Telemetry Portal',
        callback: 'https://ops.example.invalid/auth/callback',
        pkce: true,
        active: true,
      },
    ],
    batches: [
      {
        id: 'LIC-OPS-01',
        seats: 80,
        used: 62,
        bucket: '30-90d',
        revoked: false,
      },
    ],
    dnsRecords: [
      {
        id: 'd-ops-1',
        host: 'ops.example.invalid',
        type: 'CNAME',
        target: 'ops-ap.example.invalid',
        weight: 100,
        healthy: true,
      },
    ],
    nextBatchSeq: 2,
  },
  'ws-lab': {
    oauthApps: [
      {
        id: 'oa-lab-1',
        name: 'Sandbox Notebook OAuth',
        callback: 'https://lab.example.invalid/oauth/callback',
        pkce: true,
        active: false,
      },
    ],
    batches: [
      {
        id: 'LIC-LAB-01',
        seats: 30,
        used: 12,
        bucket: '>90d',
        revoked: false,
      },
    ],
    dnsRecords: [
      {
        id: 'd-lab-1',
        host: 'lab.example.invalid',
        type: 'A',
        target: '192.0.2.42',
        weight: 100,
        healthy: true,
      },
    ],
    nextBatchSeq: 2,
  },
};

export function GovernanceHub({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [workspaceId, setWorkspaceId] = useState(workspaces[0].id);
  const [tab, setTab] = useState<GovTab>('licenses');
  const [stateByWorkspace, setStateByWorkspace] = useState<
    Record<string, WorkspaceGovState>
  >(initialWorkspaceState);

  const currentWs =
    stateByWorkspace[workspaceId] ?? stateByWorkspace['ws-core'];
  const { oauthApps, batches, dnsRecords } = currentWs;

  const updateCurrentWorkspace = (
    updater: (ws: WorkspaceGovState) => WorkspaceGovState,
  ) => {
    setStateByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: updater(prev[workspaceId] ?? prev['ws-core']),
    }));
  };

  const issueBatch = () => {
    const prefix = workspaceId.replace('ws-', '').toUpperCase();
    updateCurrentWorkspace((ws) => ({
      ...ws,
      nextBatchSeq: ws.nextBatchSeq + 1,
      batches: [
        {
          id: `LIC-${prefix}-${String(ws.nextBatchSeq).padStart(2, '0')}`,
          seats: 25,
          used: 0,
          bucket: '>90d',
          revoked: false,
        },
        ...ws.batches,
      ],
    }));
  };

  const toggleRevokeBatch = (id: string) => {
    updateCurrentWorkspace((ws) => ({
      ...ws,
      batches: ws.batches.map((b) =>
        b.id === id ? { ...b, revoked: !b.revoked } : b,
      ),
    }));
  };

  const toggleOAuth = (id: string) => {
    updateCurrentWorkspace((ws) => ({
      ...ws,
      oauthApps: ws.oauthApps.map((a) =>
        a.id === id ? { ...a, active: !a.active } : a,
      ),
    }));
  };

  const toggleDnsHealth = (id: string) => {
    updateCurrentWorkspace((ws) => ({
      ...ws,
      dnsRecords: ws.dnsRecords.map((r) =>
        r.id === id ? { ...r, healthy: !r.healthy } : r,
      ),
    }));
  };

  return (
    <section
      aria-label={
        zh ? '身份、授权与域名治理中心' : 'Identity, Licensing & DNS Governance'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? '身份、授权与域名治理中心'
              : 'Identity, Licensing & DNS Governance'}
          </h1>
          <select
            aria-label={zh ? '切换工作区' : 'Switch workspace'}
            className="pm-input pm-select-inline"
            onChange={(e) => setWorkspaceId(e.target.value)}
            value={workspaceId}
          >
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name}
              </option>
            ))}
          </select>
        </div>

        <div className="pm-pill-group">
          {(
            [
              { id: 'licenses', label: zh ? '授权批次' : 'Licenses' },
              { id: 'oauth', label: zh ? 'OAuth 应用' : 'OAuth Apps' },
              { id: 'dns', label: zh ? '域名与 DNS' : 'DNS Routing' },
              { id: 'catalog', label: zh ? '架构目录' : 'Service Catalog' },
            ] as const
          ).map((t) => (
            <button
              aria-pressed={tab === t.id}
              className="pm-pill"
              key={t.id}
              onClick={() => setTab(t.id)}
              type="button"
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-billing-body">
        {tab === 'licenses' && (
          <>
            <div className="pm-card__actions">
              <div className="pm-pill-group tabular-nums">
                <span className="pm-badge pm-badge--warn">
                  {'<30d'}:{' '}
                  {
                    batches.filter((b) => b.bucket === '<30d' && !b.revoked)
                      .length
                  }
                </span>
                <span className="pm-badge pm-badge--accent">
                  30–90d:{' '}
                  {
                    batches.filter((b) => b.bucket === '30-90d' && !b.revoked)
                      .length
                  }
                </span>
                <span className="pm-badge pm-badge--ok">
                  {'>90d'}:{' '}
                  {
                    batches.filter((b) => b.bucket === '>90d' && !b.revoked)
                      .length
                  }
                </span>
              </div>
              <button
                className="pm-btn pm-btn--primary"
                onClick={issueBatch}
                type="button"
              >
                {zh ? '+ 签发新授权批次' : '+ Issue License Batch'}
              </button>
            </div>

            <div className="pm-plan-grid">
              {batches.map((b) => (
                <article
                  className="pm-card"
                  data-disabled={b.revoked}
                  key={b.id}
                >
                  <div className="pm-card__actions">
                    <strong className="tabular-nums">{b.id}</strong>
                    <span
                      className={`pm-badge ${b.revoked ? 'pm-badge--warn' : 'pm-badge--ok'}`}
                    >
                      {b.revoked
                        ? zh
                          ? '已吊销'
                          : 'Revoked'
                        : `${zh ? '到期桶' : 'Bucket'} ${b.bucket}`}
                    </span>
                  </div>
                  <span className="pm-agent-node__meta tabular-nums">
                    {zh
                      ? `席位 ${b.used} / ${b.seats}`
                      : `Seats ${b.used} / ${b.seats}`}
                  </span>
                  <button
                    className="pm-btn"
                    onClick={() => toggleRevokeBatch(b.id)}
                    type="button"
                  >
                    {b.revoked
                      ? zh
                        ? '恢复批次'
                        : 'Restore'
                      : zh
                        ? '吊销批次'
                        : 'Revoke'}
                  </button>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === 'oauth' && (
          <div className="pm-chunk-list">
            {oauthApps.map((app) => (
              <article
                className="pm-card"
                data-disabled={!app.active}
                key={app.id}
              >
                <div className="pm-card__actions">
                  <strong>{app.name}</strong>
                  <div className="pm-pill-group">
                    {app.pkce && (
                      <span className="pm-badge pm-badge--accent">PKCE</span>
                    )}
                    <button
                      className="pm-btn"
                      onClick={() => toggleOAuth(app.id)}
                      type="button"
                    >
                      {app.active
                        ? zh
                          ? '停用客户端'
                          : 'Disable'
                        : zh
                          ? '重新启用'
                          : 'Enable'}
                    </button>
                  </div>
                </div>
                <code className="pm-md-inline-code">{app.callback}</code>
              </article>
            ))}
          </div>
        )}

        {tab === 'dns' && (
          <div className="pm-md-table-wrap">
            <table className="pm-md-table">
              <thead>
                <tr>
                  <th>{zh ? '主机名' : 'Host'}</th>
                  <th>{zh ? '类型' : 'Type'}</th>
                  <th>{zh ? '目标值' : 'Target'}</th>
                  <th>{zh ? '权重' : 'Weight'}</th>
                  <th>{zh ? '调度状态' : 'Health'}</th>
                </tr>
              </thead>
              <tbody>
                {dnsRecords.map((r) => (
                  <tr key={r.id}>
                    <td>{r.host}</td>
                    <td>
                      <span className="pm-badge">{r.type}</span>
                    </td>
                    <td>
                      <code>{r.target}</code>
                    </td>
                    <td className="tabular-nums">{r.weight}%</td>
                    <td>
                      <button
                        aria-pressed={r.healthy}
                        className="pm-btn"
                        onClick={() => toggleDnsHealth(r.id)}
                        type="button"
                      >
                        {r.healthy
                          ? zh
                            ? '在线路由'
                            : 'Healthy'
                          : zh
                            ? '已摘流'
                            : 'Drained'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'catalog' && (
          <div className="pm-md-table-wrap">
            <table className="pm-md-table">
              <thead>
                <tr>
                  <th>{zh ? '架构层' : 'Layer'}</th>
                  <th>{zh ? '服务' : 'Service'}</th>
                  <th>{zh ? '路由前缀' : 'Route'}</th>
                  <th>{zh ? '端口' : 'Port'}</th>
                  <th>{zh ? '健康状态' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {archCatalog.map((c) => (
                  <tr key={c.service}>
                    <td>{c.layer}</td>
                    <td>
                      <strong>{c.service}</strong>
                    </td>
                    <td>
                      <code>{c.route}</code>
                    </td>
                    <td className="tabular-nums">{c.port}</td>
                    <td>
                      <span
                        className={`pm-badge ${
                          c.status === 'healthy'
                            ? 'pm-badge--ok'
                            : 'pm-badge--warn'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
