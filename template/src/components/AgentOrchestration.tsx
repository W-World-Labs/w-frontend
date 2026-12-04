import { useEffect, useState } from 'react';
import type { Locale } from '../lib/preferences';

type AgentStatus = 'done' | 'running' | 'queued' | 'paused';

interface AgentNode {
  id: string;
  role: { 'zh-CN': string; en: string };
  model: string;
  status: AgentStatus;
  latencyMs: number;
  tokens: number;
  stage: number;
  toolCall: string;
  output: { 'zh-CN': string; en: string };
}

const initialNodes: AgentNode[] = [
  {
    id: 'planner',
    role: { 'zh-CN': '01 规划代理 · Planner', en: '01 Planner Agent' },
    model: 'GPT-5',
    status: 'done',
    latencyMs: 620,
    tokens: 1420,
    stage: 0,
    toolCall: 'plan_dag(goal="release-audit")',
    output: {
      'zh-CN': '已拆解为 2 条并行检索/编码子任务，预计总耗时 < 4s。',
      en: 'Decomposed into 2 parallel research & coding subtasks (< 4s est).',
    },
  },
  {
    id: 'researcher',
    role: { 'zh-CN': '02 检索代理 · Researcher', en: '02 Researcher Agent' },
    model: 'Gemini 2.5',
    status: 'done',
    latencyMs: 840,
    tokens: 3180,
    stage: 1,
    toolCall: 'kb_search(query="canary rollback", top_k=5)',
    output: {
      'zh-CN':
        '命中 5 条高相关切片（docs/baseline.md, deploy/edge-runbook.md）。',
      en: 'Retrieved 5 relevant chunks from docs/baseline.md & edge-runbook.md.',
    },
  },
  {
    id: 'coder',
    role: { 'zh-CN': '03 编码代理 · Coder', en: '03 Coder Agent' },
    model: 'Claude 4.5',
    status: 'running',
    latencyMs: 1310,
    tokens: 4620,
    stage: 1,
    toolCall: 'apply_patch(files=["src/routes/modules.tsx"])',
    output: {
      'zh-CN': '正在生成变更补丁并运行 Vitest + TypeScript 严格检查...',
      en: 'Applying patch and running Vitest + strict TypeScript checks...',
    },
  },
  {
    id: 'reviewer',
    role: { 'zh-CN': '04 审查代理 · Reviewer', en: '04 Reviewer Agent' },
    model: 'GPT-5',
    status: 'queued',
    latencyMs: 0,
    tokens: 0,
    stage: 2,
    toolCall: 'review_diff(severity="bug,security")',
    output: {
      'zh-CN': '等待编码代理交付 diff 与单测报告。',
      en: 'Waiting for Coder Agent diff and unit test report.',
    },
  },
  {
    id: 'publisher',
    role: { 'zh-CN': '05 发布代理 · Publisher', en: '05 Publisher Agent' },
    model: 'GPT-5-mini',
    status: 'queued',
    latencyMs: 0,
    tokens: 0,
    stage: 3,
    toolCall: 'deploy_pages(env="production")',
    output: {
      'zh-CN': '审查通过后触发 Cloudflare Pages 构建与回滚快照登记。',
      en: 'Triggers Cloudflare Pages deploy and snapshot tag once approved.',
    },
  },
];

const statusText: Record<AgentStatus, { 'zh-CN': string; en: string }> = {
  done: { 'zh-CN': '已完成', en: 'Done' },
  running: { 'zh-CN': '运行中', en: 'Running' },
  queued: { 'zh-CN': '等待中', en: 'Queued' },
  paused: { 'zh-CN': '已暂停', en: 'Paused' },
};

export function AgentOrchestration({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [nodes, setNodes] = useState<AgentNode[]>(initialNodes);
  const [selectedId, setSelectedId] = useState<string>('coder');
  const [isSimulating, setIsSimulating] = useState(false);
  const [handoffs, setHandoffs] = useState<
    {
      id: string;
      from: string;
      to: string;
      note: { 'zh-CN': string; en: string };
    }[]
  >([
    {
      id: 'h1',
      from: 'Planner',
      to: 'Researcher + Coder',
      note: {
        'zh-CN': '派发并行任务：规范检索与组件实现',
        en: 'Dispatched parallel tasks: spec lookup & implementation',
      },
    },
    {
      id: 'h2',
      from: 'Researcher',
      to: 'Coder',
      note: {
        'zh-CN': '移交 5 条高置信度切片与 token 约束',
        en: 'Handed off 5 high-confidence chunks & token constraints',
      },
    },
  ]);

  useEffect(() => {
    if (!isSimulating) return;
    const hasPaused = nodes.some((n) => n.status === 'paused');
    if (hasPaused) return;

    const timer = window.setTimeout(() => {
      const runningStages = nodes
        .filter((n) => n.status === 'running')
        .map((n) => n.stage);
      const currentStage =
        runningStages.length > 0 ? Math.min(...runningStages) : -1;

      if (currentStage === -1) {
        const queuedStages = nodes
          .filter((n) => n.status === 'queued')
          .map((n) => n.stage);
        if (queuedStages.length === 0) {
          setIsSimulating(false);
          return;
        }
        const nextQueued = Math.min(...queuedStages);
        setNodes((prev) =>
          prev.map((n) =>
            n.stage === nextQueued && n.status === 'queued'
              ? { ...n, status: 'running' }
              : n,
          ),
        );
        return;
      }

      const nextStage = currentStage + 1;
      const hasNextStage = nodes.some((n) => n.stage === nextStage);

      setNodes((prev) =>
        prev.map((n) => {
          if (n.stage === currentStage && n.status === 'running') {
            return {
              ...n,
              status: 'done',
              latencyMs: n.latencyMs || 540 + n.stage * 180,
              tokens: n.tokens || 1200 + n.stage * 650,
            };
          }
          if (hasNextStage && n.stage === nextStage && n.status === 'queued') {
            return { ...n, status: 'running' };
          }
          return n;
        }),
      );

      if (!hasNextStage) {
        setIsSimulating(false);
        setHandoffs((prev) => [
          {
            id: `h-${prev.length + 1}`,
            from: 'Reviewer',
            to: 'Publisher',
            note: {
              'zh-CN': '全链路检查通过，已发布生产版本',
              en: 'All checks passed; production deploy completed',
            },
          },
          ...prev,
        ]);
      }
    }, 550);

    return () => window.clearTimeout(timer);
  }, [isSimulating, nodes]);

  const selected = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const totalTokens = nodes.reduce((sum, n) => sum + n.tokens, 0);
  const doneCount = nodes.filter((n) => n.status === 'done').length;

  const runSimulation = () => {
    setNodes((prev) =>
      prev.map((n) => ({
        ...n,
        status: n.stage === 0 ? 'running' : 'queued',
      })),
    );
    setIsSimulating(true);
  };

  const toggleNodePause = (id: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, status: n.status === 'paused' ? 'running' : 'paused' }
          : n,
      ),
    );
  };

  const retryNode = (id: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, status: 'done', latencyMs: 490, tokens: n.tokens + 320 }
          : n,
      ),
    );
  };

  const stages = [0, 1, 2, 3];

  return (
    <section
      aria-label={zh ? '多 Agent 协作编排' : 'Multi-Agent Orchestration'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? '多 Agent 协作拓扑与调度' : 'Multi-Agent Workflow Graph'}
          </h1>
          <span className="pm-badge tabular-nums">
            {doneCount}/{nodes.length} {zh ? '节点完成' : 'done'}
          </span>
          <span className="pm-badge tabular-nums">
            {totalTokens.toLocaleString()} tokens
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            className="pm-btn pm-btn--primary"
            disabled={isSimulating}
            onClick={runSimulation}
            type="button"
          >
            {isSimulating
              ? zh
                ? '编排运行中...'
                : 'Running DAG...'
              : zh
                ? '▶ 运行全链路'
                : '▶ Run Workflow'}
          </button>
        </div>
      </header>

      <div className="pm-agent-grid">
        <div className="pm-dag-canvas">
          {stages.map((stageIdx) => (
            <div className="pm-dag-col" key={stageIdx}>
              <span className="pm-dag-stage">
                {zh ? `阶段 ${stageIdx + 1}` : `Stage ${stageIdx + 1}`}
              </span>
              {nodes
                .filter((n) => n.stage === stageIdx)
                .map((node) => (
                  <button
                    aria-pressed={selected.id === node.id}
                    className="pm-agent-node"
                    data-status={node.status}
                    key={node.id}
                    onClick={() => setSelectedId(node.id)}
                    type="button"
                  >
                    <div className="pm-card__actions">
                      <strong>{node.role[locale]}</strong>
                      <span
                        className={`pm-badge ${
                          node.status === 'done'
                            ? 'pm-badge--ok'
                            : node.status === 'running'
                              ? 'pm-badge--accent'
                              : node.status === 'paused'
                                ? 'pm-badge--warn'
                                : ''
                        }`}
                      >
                        {statusText[node.status][locale]}
                      </span>
                    </div>
                    <div className="pm-agent-node__meta tabular-nums">
                      <span>{node.model}</span>
                      <span>
                        {node.latencyMs > 0 ? `${node.latencyMs}ms` : '—'}
                      </span>
                    </div>
                    <code className="pm-agent-node__tool">{node.toolCall}</code>
                  </button>
                ))}
            </div>
          ))}
        </div>

        <aside className="pm-agent-inspector">
          <div className="pm-card__actions">
            <strong>{selected.role[locale]}</strong>
            <span className="pm-badge">
              {statusText[selected.status][locale]}
            </span>
          </div>
          <code className="pm-md-inline-code">{selected.toolCall}</code>
          <p className="pm-mail-body">{selected.output[locale]}</p>

          <div className="pm-pill-group">
            <button
              aria-pressed={selected.status === 'paused'}
              className="pm-btn"
              onClick={() => toggleNodePause(selected.id)}
              type="button"
            >
              {selected.status === 'paused'
                ? zh
                  ? '恢复节点'
                  : 'Resume'
                : zh
                  ? '暂停节点'
                  : 'Pause'}
            </button>
            <button
              className="pm-btn pm-btn--primary"
              onClick={() => retryNode(selected.id)}
              type="button"
            >
              {zh ? '单步重试' : 'Re-run Step'}
            </button>
          </div>

          <div className="pm-handoffs">
            <span className="pm-dag-stage">
              {zh ? '代理交接日志' : 'Agent Handoff Log'}
            </span>
            {handoffs.map((h) => (
              <div className="pm-handoff-row" key={h.id}>
                <strong>
                  {h.from} → {h.to}
                </strong>
                <span>{h.note[locale]}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
