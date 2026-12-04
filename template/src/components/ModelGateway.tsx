import { useMemo, useState } from 'react';
import type { Locale } from '../lib/preferences';

interface ProviderNode {
  id: string;
  name: string;
  region: string;
  weight: number;
  healthy: boolean;
  p95Ms: number;
}

interface TraceSpan {
  name: string;
  startPct: number;
  widthPct: number;
  ms: number;
}

interface TraceRow {
  id: string;
  route: string;
  provider: string;
  status: '200' | '429' | '502';
  ttftMs: number;
  totalMs: number;
  tokens: number;
  costUsd: number;
  spans: TraceSpan[];
}

const initialProviders: ProviderNode[] = [
  {
    id: 'p-openai',
    name: 'OpenAI GPT-5',
    region: 'us-east',
    weight: 55,
    healthy: true,
    p95Ms: 640,
  },
  {
    id: 'p-anthropic',
    name: 'Anthropic Claude 4.5',
    region: 'us-west',
    weight: 30,
    healthy: true,
    p95Ms: 590,
  },
  {
    id: 'p-gemini',
    name: 'Google Gemini 2.5',
    region: 'ap-east',
    weight: 15,
    healthy: true,
    p95Ms: 480,
  },
];

const traceRows: TraceRow[] = [
  {
    id: 'tr-9041',
    route: '/v1/chat/completions',
    provider: 'OpenAI GPT-5',
    status: '200',
    ttftMs: 180,
    totalMs: 740,
    tokens: 1240,
    costUsd: 0.011,
    spans: [
      { name: 'edge.auth', startPct: 0, widthPct: 5, ms: 18 },
      { name: 'cache.lookup', startPct: 5, widthPct: 8, ms: 34 },
      { name: 'llm.stream', startPct: 13, widthPct: 79, ms: 632 },
      { name: 'guardrail.pii', startPct: 92, widthPct: 8, ms: 56 },
    ],
  },
  {
    id: 'tr-9040',
    route: '/v1/agents/plan',
    provider: 'Anthropic Claude 4.5',
    status: '200',
    ttftMs: 150,
    totalMs: 610,
    tokens: 1860,
    costUsd: 0.015,
    spans: [
      { name: 'edge.auth', startPct: 0, widthPct: 4, ms: 14 },
      { name: 'kb.retrieve', startPct: 4, widthPct: 16, ms: 96 },
      { name: 'llm.stream', startPct: 20, widthPct: 73, ms: 458 },
      { name: 'guardrail.pii', startPct: 93, widthPct: 7, ms: 42 },
    ],
  },
  {
    id: 'tr-9039',
    route: '/v1/kb/rerank',
    provider: 'Google Gemini 2.5',
    status: '200',
    ttftMs: 95,
    totalMs: 320,
    tokens: 680,
    costUsd: 0.004,
    spans: [
      { name: 'edge.auth', startPct: 0, widthPct: 6, ms: 16 },
      { name: 'rerank.batch', startPct: 6, widthPct: 88, ms: 282 },
      { name: 'cache.write', startPct: 94, widthPct: 6, ms: 22 },
    ],
  },
  {
    id: 'tr-9038',
    route: '/v1/chat/completions',
    provider: 'OpenAI GPT-5',
    status: '429',
    ttftMs: 42,
    totalMs: 42,
    tokens: 0,
    costUsd: 0,
    spans: [
      { name: 'edge.auth', startPct: 0, widthPct: 30, ms: 12 },
      { name: 'rate_limit.reject', startPct: 30, widthPct: 70, ms: 30 },
    ],
  },
];

export function ModelGateway({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [providers, setProviders] = useState<ProviderNode[]>(initialProviders);
  const [statusFilter, setStatusFilter] = useState<'all' | '200' | 'err'>(
    'all',
  );
  const [traceQuery, setTraceQuery] = useState('');
  const [selectedTraceId, setSelectedTraceId] = useState<string>('tr-9041');

  const activeProviders = providers.filter((p) => p.healthy);
  const visibleTraces = useMemo(() => {
    const q = traceQuery.trim().toLowerCase();
    return traceRows.filter((t) => {
      const statusOk =
        statusFilter === 'all'
          ? true
          : statusFilter === '200'
            ? t.status === '200'
            : t.status !== '200';
      const queryOk =
        !q || `${t.id} ${t.route} ${t.provider}`.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [statusFilter, traceQuery]);

  const selectedTrace =
    visibleTraces.find((t) => t.id === selectedTraceId) ??
    visibleTraces[0] ??
    null;

  const toggleCircuit = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, healthy: !p.healthy } : p)),
    );
  };

  return (
    <section
      aria-label={
        zh ? '模型路由与链路观测台' : 'LLM Gateway & Trace Observability'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? '模型路由网关与 Trace 瀑布观测'
              : 'LLM Routing Gateway & Trace Waterfall'}
          </h1>
          <span
            className={`pm-badge tabular-nums ${
              activeProviders.length > 0 ? 'pm-badge--ok' : 'pm-badge--warn'
            }`}
          >
            {activeProviders.length}/{providers.length}{' '}
            {zh ? '供应商在线' : 'providers online'}
          </span>
        </div>
        <div className="pm-pill-group">
          {(
            [
              { id: 'all', label: zh ? '全部 Trace' : 'All Traces' },
              { id: '200', label: '200 OK' },
              { id: 'err', label: zh ? '限流/异常' : 'Errors' },
            ] as const
          ).map((f) => (
            <button
              aria-pressed={statusFilter === f.id}
              className="pm-pill"
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              type="button"
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-billing-body">
        <div className="pm-plan-grid">
          {providers.map((p) => (
            <article className="pm-card" data-disabled={!p.healthy} key={p.id}>
              <div className="pm-card__actions">
                <strong>{p.name}</strong>
                <span
                  className={`pm-badge ${p.healthy ? 'pm-badge--ok' : 'pm-badge--warn'}`}
                >
                  {p.healthy
                    ? zh
                      ? '正常路由'
                      : 'Active'
                    : zh
                      ? '已熔断降级'
                      : 'Tripped'}
                </span>
              </div>
              <div className="pm-agent-node__meta tabular-nums">
                <span>{p.region}</span>
                <span>P95 {p.p95Ms}ms</span>
                <span>{zh ? `权重 ${p.weight}%` : `Weight ${p.weight}%`}</span>
              </div>
              <button
                aria-pressed={!p.healthy}
                className="pm-btn"
                onClick={() => toggleCircuit(p.id)}
                type="button"
              >
                {p.healthy
                  ? zh
                    ? '触发熔断降级'
                    : 'Trip Circuit'
                  : zh
                    ? '恢复路由'
                    : 'Restore Route'}
              </button>
            </article>
          ))}
        </div>

        <div className="pm-inbox-grid">
          <div className="pm-mail-list">
            <input
              aria-label={zh ? '筛选 Trace' : 'Filter traces'}
              className="pm-input"
              onChange={(e) => setTraceQuery(e.target.value)}
              placeholder={
                zh
                  ? '按 Trace ID / 路由 / 模型过滤...'
                  : 'Filter by trace ID, route, provider...'
              }
              value={traceQuery}
            />
            {visibleTraces.map((tr) => (
              <button
                aria-pressed={selectedTrace?.id === tr.id}
                className="pm-mail-item"
                key={tr.id}
                onClick={() => setSelectedTraceId(tr.id)}
                type="button"
              >
                <div className="pm-mail-item__top tabular-nums">
                  <span>{tr.id}</span>
                  <span
                    className={`pm-badge ${
                      tr.status === '200' ? 'pm-badge--ok' : 'pm-badge--warn'
                    }`}
                  >
                    {tr.status}
                  </span>
                </div>
                <strong>{tr.route}</strong>
                <div className="pm-agent-node__meta tabular-nums">
                  <span>{tr.provider}</span>
                  <span>{tr.totalMs}ms</span>
                </div>
              </button>
            ))}
          </div>

          <div className="pm-mail-reader">
            {selectedTrace ? (
              <div className="pm-kb-top">
                <div className="pm-card__actions">
                  <strong>
                    {selectedTrace.id} · {selectedTrace.route}
                  </strong>
                  <span className="pm-badge pm-badge--accent tabular-nums">
                    {'$' + selectedTrace.costUsd.toFixed(3)} ·{' '}
                    {selectedTrace.tokens} tok · TTFT {selectedTrace.ttftMs}ms
                  </span>
                </div>

                <div className="pm-chunk-list">
                  {selectedTrace.spans.map((sp) => (
                    <div className="pm-usage-row" key={sp.name}>
                      <div className="pm-usage-row__head tabular-nums">
                        <code>{sp.name}</code>
                        <span>{sp.ms} ms</span>
                      </div>
                      <div className="pm-waterfall-track">
                        <span
                          className="pm-waterfall-bar"
                          style={{
                            left: `${sp.startPct}%`,
                            width: `${sp.widthPct}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="pm-mail-body">
                {zh ? '当前筛选下无链路日志' : 'No traces match this filter'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
