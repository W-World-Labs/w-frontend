import { useRef, useState } from 'react';
import type { Locale } from '../lib/preferences';

const modelChoices = [
  'GPT-5',
  'Claude 4.5',
  'Gemini 2.5',
  'Llama 4 70B',
] as const;
type ModelChoice = (typeof modelChoices)[number];

interface EvalSnapshot {
  id: string;
  version: string;
  winner: 'A' | 'B' | 'tie';
  scoreA: number;
  scoreB: number;
  modelA: ModelChoice;
  modelB: ModelChoice;
}

const modelLatency: Record<ModelChoice, number> = {
  'GPT-5': 820,
  'Claude 4.5': 740,
  'Gemini 2.5': 590,
  'Llama 4 70B': 410,
};

const modelCost: Record<ModelChoice, string> = {
  'GPT-5': '$0.014',
  'Claude 4.5': '$0.012',
  'Gemini 2.5': '$0.007',
  'Llama 4 70B': '$0.003',
};

export function EvalPlayground({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [modelA, setModelA] = useState<ModelChoice>('GPT-5');
  const [modelB, setModelB] = useState<ModelChoice>('Claude 4.5');
  const [temperature, setTemperature] = useState(0.2);
  const [prompt, setPrompt] = useState(
    zh
      ? '请把以下边缘网关告警整理成 3 条可执行排障步骤，并给出回滚 CLI 命令。'
      : 'Summarize this edge gateway alert into 3 actionable triage steps and a rollback CLI command.',
  );
  const [runCount, setRunCount] = useState(1);
  const [vote, setVote] = useState<'A' | 'B' | 'tie' | null>(null);
  const [blindMode, setBlindMode] = useState(false);
  const snapSeqRef = useRef(2);
  const [snapshots, setSnapshots] = useState<EvalSnapshot[]>([
    {
      id: 'snap-1',
      version: 'prompt-v1',
      winner: 'B',
      scoreA: 91,
      scoreB: 94,
      modelA: 'GPT-5',
      modelB: 'Claude 4.5',
    },
  ]);

  const scoreA = Math.min(
    99,
    Math.round(92 + (0.5 - temperature) * 4 + (runCount % 3)),
  );
  const scoreB = Math.min(
    99,
    Math.round(94 + (0.4 - temperature) * 3 + ((runCount + 1) % 2)),
  );

  const runComparison = () => {
    setRunCount((c) => c + 1);
    setVote(null);
  };

  const saveSnapshot = () => {
    const seq = snapSeqRef.current;
    snapSeqRef.current += 1;
    setSnapshots((prev) => [
      {
        id: `snap-${seq}`,
        version: `prompt-v${seq}`,
        winner: vote ?? (scoreA >= scoreB ? 'A' : 'B'),
        scoreA,
        scoreB,
        modelA,
        modelB,
      },
      ...prev,
    ]);
  };

  return (
    <section
      aria-label={zh ? 'Prompt 与模型评测对比台' : 'Prompt & Model Eval Arena'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? 'Prompt 调试与双模型评测对比'
              : 'Prompt Studio & Model Eval Arena'}
          </h1>
          <span className="pm-badge tabular-nums">Run #{runCount}</span>
        </div>
        <div className="pm-pill-group">
          <button
            aria-pressed={blindMode}
            className="pm-pill"
            onClick={() => setBlindMode((v) => !v)}
            type="button"
          >
            {zh ? '盲测模式' : 'Blind Mode'}
          </button>
          <button className="pm-btn" onClick={saveSnapshot} type="button">
            {zh ? '保存版本快照' : 'Save Snapshot'}
          </button>
          <button
            className="pm-btn pm-btn--primary"
            onClick={runComparison}
            type="button"
          >
            {zh ? '▶ 运行双侧对比' : '▶ Run Eval'}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        <div className="pm-panel">
          <div className="pm-card__actions">
            <strong>{zh ? '系统与测试 Prompt' : 'Evaluation Prompt'}</strong>
            <label className="pm-pill-group">
              <span className="pm-dag-stage">Temp</span>
              <input
                aria-label="Temperature"
                max={1}
                min={0}
                onChange={(e) => setTemperature(Number(e.target.value))}
                step={0.1}
                type="range"
                value={temperature}
              />
              <span className="pm-badge tabular-nums">
                {temperature.toFixed(1)}
              </span>
            </label>
          </div>
          <textarea
            aria-label={zh ? '评测 Prompt 输入' : 'Evaluation prompt input'}
            className="pm-input pm-textarea"
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            value={prompt}
          />
        </div>

        <div className="pm-eval-cols">
          {[
            {
              side: 'A' as const,
              model: modelA,
              setModel: setModelA,
              score: scoreA,
              summary: zh
                ? '1) 检查 AP-East 边缘节点 P99 突增；2) 核对缓存命中率是否低于 92%；3) 执行 wrangler rollback 回退至稳定快照。'
                : '1) Inspect AP-East P99 spike; 2) Verify cache hit ratio >= 92%; 3) Run wrangler rollback to the previous immutable snapshot.',
            },
            {
              side: 'B' as const,
              model: modelB,
              setModel: setModelB,
              score: scoreB,
              summary: zh
                ? '1) 先暂停 25% 扩量防止扩散；2) 对比最近部署 diff 与错误日志；3) 使用 wrangler rollback --message "p99 regression" 立即恢复。'
                : '1) Freeze 25% canary expansion; 2) Diff recent deployment logs; 3) Execute wrangler rollback --message "p99 regression" immediately.',
            },
          ].map((col) => (
            <article className="pm-card" key={col.side}>
              <div className="pm-card__actions">
                <div className="pm-pill-group">
                  <span className="pm-badge pm-badge--accent">
                    {blindMode ? `Candidate ${col.side}` : col.model}
                  </span>
                  <span className="pm-badge tabular-nums">
                    {modelLatency[col.model]}ms · {modelCost[col.model]}
                  </span>
                </div>
                <span className="pm-badge pm-badge--ok tabular-nums">
                  Rubric {col.score}/100
                </span>
              </div>

              {!blindMode && (
                <div className="pm-pill-group">
                  {modelChoices.map((m) => (
                    <button
                      aria-pressed={col.model === m}
                      className="pm-pill"
                      key={m}
                      onClick={() => col.setModel(m)}
                      type="button"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}

              <p className="pm-mail-body">{col.summary}</p>
            </article>
          ))}
        </div>

        <div className="pm-card__actions">
          <div className="pm-pill-group">
            {(
              [
                { id: 'A', label: zh ? '选 A 更优' : 'A is better' },
                { id: 'tie', label: zh ? '平局' : 'Tie' },
                { id: 'B', label: zh ? '选 B 更优' : 'B is better' },
              ] as const
            ).map((opt) => (
              <button
                aria-pressed={vote === opt.id}
                className="pm-btn"
                key={opt.id}
                onClick={() => setVote(opt.id)}
                type="button"
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="pm-pill-group">
            {snapshots.slice(0, 3).map((s) => (
              <span className="pm-badge tabular-nums" key={s.id}>
                {s.version}: {s.winner} ({s.scoreA}/{s.scoreB})
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
