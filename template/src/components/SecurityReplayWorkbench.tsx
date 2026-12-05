import { useState } from 'react';
import {
  computeSecurityRiskSummary,
  type SecurityConnection,
} from '../lib/domain-workbenches';
import type { Locale } from '../lib/preferences';

const replaySteps = [
  'T+00m Recon',
  'T+04m Lateral',
  'T+09m Exfil Attempt',
  'T+12m Contained',
];

const securityRules = [
  { id: 'r-waf', label: { 'zh-CN': 'WAF SQLi 拦截', en: 'WAF SQLi Block' } },
  { id: 'r-dlp', label: { 'zh-CN': '出向 DLP 阻断', en: 'Egress DLP' } },
  { id: 'r-mtls', label: { 'zh-CN': '零信任 mTLS', en: 'Zero-Trust mTLS' } },
];

const connectionSeed: SecurityConnection[] = [
  {
    id: 'conn-1',
    host: 'edge-gw-01.example.invalid',
    process: 'nginx-worker',
    dest: 'probe-99.example.invalid:443',
    severity: 'medium',
    mitigatedByRule: 'r-waf',
    minStep: 0,
  },
  {
    id: 'conn-2',
    host: 'app-node-04.example.invalid',
    process: 'ssh-agent',
    dest: 'db-ro-03.example.invalid:5432',
    severity: 'high',
    mitigatedByRule: 'r-mtls',
    minStep: 1,
  },
  {
    id: 'conn-3',
    host: 'db-ro-03.example.invalid',
    process: 'curl-export',
    dest: 'drop-02.example.invalid:8443',
    severity: 'high',
    mitigatedByRule: 'r-dlp',
    minStep: 2,
  },
  {
    id: 'conn-4',
    host: 'workstation-08.example.invalid',
    process: 'auditd',
    dest: 'siem.example.invalid:9200',
    severity: 'low',
    mitigatedByRule: 'r-mtls',
    minStep: 0,
  },
];

export function SecurityReplayWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [stepIdx, setStepIdx] = useState<number>(2);
  const [enabledRules, setEnabledRules] = useState<Set<string>>(
    () => new Set(['r-waf']),
  );
  const [isolatedIds, setIsolatedIds] = useState<Set<string>>(() => new Set());

  const summary = computeSecurityRiskSummary(
    connectionSeed,
    stepIdx,
    enabledRules,
    isolatedIds,
  );
  const visibleConnections = connectionSeed.filter((c) => stepIdx >= c.minStep);

  const toggleRule = (id: string) => {
    setEnabledRules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleIsolate = (id: string) => {
    setIsolatedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section
      aria-label={zh ? '网络安全感知与事件回放台' : 'Security Replay Workbench'}
      className="pm-workbench"
    >
      <header className="pm-workbench__head">
        <div>
          <h2 className="pm-workbench__title">
            {zh
              ? '资产发现、连接监控与安全事件回放台'
              : 'Asset Discovery, Process Monitor & Incident Replay'}
          </h2>
          <p className="pm-workbench__sub tabular-nums">
            {zh
              ? `当前风险分 ${summary.riskScore}/100 · 已阻断 ${summary.blockedCount}/${summary.activeCount} 条可疑链路`
              : `Risk score ${summary.riskScore}/100 · Mitigated ${summary.blockedCount}/${summary.activeCount} flows`}
          </p>
        </div>
        <span
          className={`pm-badge tabular-nums ${
            summary.riskScore > 30 ? 'pm-badge--warn' : 'pm-badge--ok'
          }`}
        >
          {replaySteps[stepIdx]}
        </span>
      </header>

      <div className="pm-panel">
        <div className="pm-card__actions">
          <div className="pm-pill-group">
            {replaySteps.map((label, i) => (
              <button
                aria-pressed={stepIdx === i}
                className="pm-pill tabular-nums"
                key={label}
                onClick={() => setStepIdx(i)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="pm-pill-group">
            {securityRules.map((rule) => (
              <button
                aria-pressed={enabledRules.has(rule.id)}
                className="pm-pill"
                key={rule.id}
                onClick={() => toggleRule(rule.id)}
                type="button"
              >
                {enabledRules.has(rule.id) ? '✓ ' : ''}
                {rule.label[locale]}
              </button>
            ))}
          </div>
        </div>

        <div
          aria-label={zh ? '连接与进程监控表' : 'Connection & process monitor'}
          className="pm-table-wrap"
          role="region"
          tabIndex={0}
        >
          <table className="pm-table">
            <thead>
              <tr>
                <th>{zh ? '资产主机' : 'Host Asset'}</th>
                <th>{zh ? '进程' : 'Process'}</th>
                <th>{zh ? '目的端点' : 'Destination'}</th>
                <th>{zh ? '状态' : 'Status'}</th>
                <th>{zh ? '处置' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {visibleConnections.map((conn) => {
                const blocked =
                  isolatedIds.has(conn.id) ||
                  enabledRules.has(conn.mitigatedByRule);
                return (
                  <tr key={conn.id}>
                    <td className="tabular-nums">{conn.host}</td>
                    <td className="tabular-nums">{conn.process}</td>
                    <td className="tabular-nums">{conn.dest}</td>
                    <td>
                      <span
                        className={`pm-badge ${
                          blocked
                            ? 'pm-badge--ok'
                            : conn.severity === 'high'
                              ? 'pm-badge--warn'
                              : 'pm-badge--accent'
                        }`}
                      >
                        {blocked
                          ? zh
                            ? '已阻断'
                            : 'Blocked'
                          : conn.severity.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button
                        className="pm-pill"
                        onClick={() => toggleIsolate(conn.id)}
                        type="button"
                      >
                        {isolatedIds.has(conn.id)
                          ? zh
                            ? '解除隔离'
                            : 'Unisolate'
                          : zh
                            ? '隔离进程'
                            : 'Isolate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
