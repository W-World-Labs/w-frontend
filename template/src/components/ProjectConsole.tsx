import { useMemo, useRef, useState } from 'react';
import type { Locale } from '../lib/preferences';
import { createTelemetryAdapter, type TelemetryStatus } from '../lib/telemetry';

type SurfaceId =
  | 'overview'
  | 'connect'
  | 'auth'
  | 'database'
  | 'storage'
  | 'functions'
  | 'realtime'
  | 'observe';

const surfaces: { id: SurfaceId; label: { 'zh-CN': string; en: string } }[] = [
  { id: 'overview', label: { 'zh-CN': '概览', en: 'Overview' } },
  { id: 'connect', label: { 'zh-CN': '连接', en: 'Connect' } },
  { id: 'auth', label: { 'zh-CN': '身份', en: 'Auth' } },
  { id: 'database', label: { 'zh-CN': '数据库', en: 'Database' } },
  { id: 'storage', label: { 'zh-CN': '存储', en: 'Storage' } },
  { id: 'functions', label: { 'zh-CN': '函数', en: 'Functions' } },
  { id: 'realtime', label: { 'zh-CN': '实时', en: 'Realtime' } },
  { id: 'observe', label: { 'zh-CN': '观测', en: 'Observe' } },
];

export function ProjectConsole({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [activeSurface, setActiveSurface] = useState<SurfaceId>('overview');
  const [tokenSeq, setTokenSeq] = useState(1);
  const [tokenVisible, setTokenVisible] = useState(false);
  const [telemetryEnabled, setTelemetryEnabled] = useState(true);
  const [telemetryStatus, setTelemetryStatus] =
    useState<TelemetryStatus>('active');
  const adapterRef = useRef(
    createTelemetryAdapter({
      enabled: true,
      transport: () => {},
    }),
  );

  const ephemeralToken = useMemo(
    () => `w_mem_ephemeral_proj_alpha_v${tokenSeq}_demo`,
    [tokenSeq],
  );

  const switchSurface = (id: SurfaceId) => {
    setActiveSurface(id);
    adapterRef.current.emit('project_console.surface_switch', {
      surface: id,
      token: ephemeralToken,
    });
    setTelemetryStatus(adapterRef.current.getStatus());
  };

  const toggleTelemetry = () => {
    const next = !telemetryEnabled;
    setTelemetryEnabled(next);
    adapterRef.current.setEnabled(next);
    setTelemetryStatus(adapterRef.current.getStatus());
  };

  return (
    <section
      aria-label={
        zh ? '多面合一 SaaS 项目控制台' : 'Multi-Surface Project Console'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? '多面合一项目控制台 · proj-alpha'
              : 'Multi-Surface Project · proj-alpha'}
          </h1>
          <span className="pm-badge pm-badge--ok">
            ap-east · example.invalid
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            aria-pressed={telemetryEnabled}
            className="pm-pill"
            onClick={toggleTelemetry}
            type="button"
          >
            {telemetryStatus === 'active'
              ? zh
                ? '遥测: 正常'
                : 'Telemetry: Active'
              : zh
                ? '遥测: 已停用（非阻塞）'
                : 'Telemetry: Off (Safe)'}
          </button>
        </div>
      </header>

      <div className="pm-proj-grid">
        <nav
          aria-label={zh ? '项目子面板' : 'Project surfaces'}
          className="pm-proj-rail"
        >
          {surfaces.map((s) => (
            <button
              aria-pressed={activeSurface === s.id}
              className="pm-thread-btn"
              key={s.id}
              onClick={() => switchSurface(s.id)}
              type="button"
            >
              <strong>{s.label[locale]}</strong>
            </button>
          ))}
        </nav>

        <div className="pm-billing-body">
          {activeSurface === 'overview' && (
            <div className="pm-plan-grid">
              <article className="pm-card">
                <span className="pm-dag-stage">
                  {zh ? '可用率 (30d)' : 'Availability (30d)'}
                </span>
                <strong className="tabular-nums">99.98%</strong>
              </article>
              <article className="pm-card">
                <span className="pm-dag-stage">
                  {zh ? '边缘函数调用' : 'Edge Invocations'}
                </span>
                <strong className="tabular-nums">1,482,910</strong>
              </article>
              <article className="pm-card">
                <span className="pm-dag-stage">
                  {zh ? '活跃连接数' : 'Active Sockets'}
                </span>
                <strong className="tabular-nums">3,240</strong>
              </article>
            </div>
          )}

          {activeSurface === 'connect' && (
            <div className="pm-panel">
              <div className="pm-card__actions">
                <strong>
                  {zh
                    ? '脱敏连接配置与内存态短期令牌'
                    : 'Sanitized Endpoints & Ephemeral Memory Token'}
                </strong>
                <span className="pm-badge pm-badge--accent">
                  TTL 15m · RAM Only
                </span>
              </div>
              <p className="pm-mail-body">
                {zh
                  ? '短期令牌仅驻留当前组件内存，刷新即失效且不写入 localStorage。'
                  : 'Short-lived token lives strictly in component memory and is never written to storage.'}
              </p>
              <code className="pm-md-inline-code pm-console-code">
                API: https://api.proj-alpha.example.invalid/v1
              </code>
              <code className="pm-md-inline-code pm-console-code">
                DB:
                postgres://readonly:***@db.proj-alpha.example.invalid:5432/app
              </code>
              <code className="pm-md-inline-code pm-console-code">
                TOKEN:{' '}
                {tokenVisible ? ephemeralToken : 'w_mem_••••••••••••••••••••'}
              </code>
              <div className="pm-pill-group">
                <button
                  aria-pressed={tokenVisible}
                  className="pm-btn"
                  onClick={() => setTokenVisible((v) => !v)}
                  type="button"
                >
                  {tokenVisible
                    ? zh
                      ? '隐藏令牌'
                      : 'Mask Token'
                    : zh
                      ? '临时明文查看'
                      : 'Reveal Token'}
                </button>
                <button
                  className="pm-btn pm-btn--primary"
                  onClick={() => setTokenSeq((n) => n + 1)}
                  type="button"
                >
                  {zh ? '轮换内存令牌' : 'Rotate Token'}
                </button>
              </div>
            </div>
          )}

          {activeSurface === 'auth' && (
            <div className="pm-panel">
              <strong>
                {zh
                  ? '身份提供方与会话策略'
                  : 'Identity Providers & Session Policy'}
              </strong>
              <div className="pm-pill-group">
                <span className="pm-badge pm-badge--ok">
                  Passkey / WebAuthn
                </span>
                <span className="pm-badge pm-badge--ok">OAuth 2.1 PKCE</span>
                <span className="pm-badge">Magic Link</span>
              </div>
              <p className="pm-mail-body tabular-nums">
                {zh
                  ? '访问令牌 TTL：15 分钟 · 刷新轮换已启用 · 回调域：auth.proj-alpha.example.invalid'
                  : 'Access TTL: 15m · Refresh rotation enabled · Callback: auth.proj-alpha.example.invalid'}
              </p>
            </div>
          )}

          {activeSurface === 'database' && (
            <div className="pm-panel">
              <strong>
                {zh ? '主从数据库实例' : 'Primary & Read Replica'}
              </strong>
              <p className="pm-mail-body tabular-nums">
                {zh
                  ? '连接池 18 / 100 · 复制延迟 4.2 ms · 最近快照 2026-12-05 13:00 UTC'
                  : 'Pool 18 / 100 · Replication lag 4.2 ms · Last snapshot 2026-12-05 13:00 UTC'}
              </p>
            </div>
          )}

          {activeSurface === 'storage' && (
            <div className="pm-panel">
              <strong>{zh ? '对象存储桶' : 'Object Storage Buckets'}</strong>
              <p className="pm-mail-body tabular-nums">
                {zh
                  ? 'assets-public (142 GB, 只读 CDN) · exports-private (38 GB, 签名 URL 有效 10m)'
                  : 'assets-public (142 GB, read-only CDN) · exports-private (38 GB, signed URL 10m)'}
              </p>
            </div>
          )}

          {activeSurface === 'functions' && (
            <div className="pm-panel">
              <strong>{zh ? '边缘计算函数' : 'Edge Functions'}</strong>
              <p className="pm-mail-body tabular-nums">
                {zh
                  ? 'edge-auth-verify (P99 8.4 ms) · webhook-dispatcher (P99 14.1 ms) · pdf-sign (P99 27.6 ms)'
                  : 'edge-auth-verify (P99 8.4 ms) · webhook-dispatcher (P99 14.1 ms) · pdf-sign (P99 27.6 ms)'}
              </p>
            </div>
          )}

          {activeSurface === 'realtime' && (
            <div className="pm-panel">
              <strong>
                {zh ? '实时频道与广播' : 'Realtime Channels & Presence'}
              </strong>
              <p className="pm-mail-body tabular-nums">
                {zh
                  ? '在线频道 128 · 广播吞吐 1,920 msg/s · 端到端 P95 31 ms'
                  : '128 active channels · 1,920 msg/s broadcast · 31 ms P95 fanout'}
              </p>
            </div>
          )}

          {activeSurface === 'observe' && (
            <div className="pm-panel">
              <strong>
                {zh
                  ? '非阻塞遥测与错误预算'
                  : 'Non-Blocking Telemetry & Error Budget'}
              </strong>
              <p className="pm-mail-body tabular-nums">
                {zh
                  ? '所有前端事件自动剥离 token/secret 字段；当前剩余月度错误预算 98.4%。'
                  : 'All client events automatically redact token/secret keys; 98.4% monthly error budget left.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
