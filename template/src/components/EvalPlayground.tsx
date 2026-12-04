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
  vote: 'A' | 'B' | 'tie' | null;
  scoreA: number;
  scoreB: number;
  modelA: ModelChoice;
  modelB: ModelChoice;
  prompt: string;
  temperature: number;
}

const modelMeta: Record<
  ModelChoice,
  {
    latency: number;
    cost: string;
    baseScore: number;
    style: { 'zh-CN': string; en: string };
  }
> = {
  'GPT-5': {
    latency: 820,
    cost: '$0.014',
    baseScore: 93,
    style: {
      'zh-CN': '结构化分步清单 + 严格回滚门禁检查',
      en: 'Structured step list + strict rollback gate checks',
    },
  },
  'Claude 4.5': {
    latency: 740,
    cost: '$0.012',
    baseScore: 95,
    style: {
      'zh-CN': '根因定位优先 + 最小化变更回滚命令',
      en: 'Root-cause first + minimal rollback command',
    },
  },
  'Gemini 2.5': {
    latency: 590,
    cost: '$0.007',
    baseScore: 90,
    style: {
      'zh-CN': '低延迟摘要 + 多区域指标对比',
      en: 'Low-latency summary + multi-region metric comparison',
    },
  },
  'Llama 4 70B': {
    latency: 410,
    cost: '$0.003',
    baseScore: 86,
    style: {
      'zh-CN': '高性价比直接输出 CLI 排查模板',
      en: 'Cost-optimized direct CLI triage template',
    },
  },
};

function computeScore(model: ModelChoice, prompt: string, temperature: number) {
  const promptBonus = Math.min(4, Math.floor(prompt.trim().length / 25));
  const tempPenalty = Math.round(Math.abs(temperature - 0.2) * 6);
  return Math.max(
    60,
    Math.min(99, modelMeta[model].baseScore + promptBonus - tempPenalty),
  );
}

function buildOutput(
  model: ModelChoice,
  prompt: string,
  temperature: number,
  locale: Locale,
) {
  const snippet =
    prompt.trim().slice(0, 44) ||
    (locale === 'zh-CN' ? '空提示词' : 'Empty prompt');
  const style = modelMeta[model].style[locale];
  return locale === 'zh-CN'
    ? `针对「${snippet}」（temp=${temperature.toFixed(1)}）：${style}；建议验证 P99 < 30ms 后再放量，异常时执行 wrangler rollback。`
    : `For "${snippet}" (temp=${temperature.toFixed(1)}): ${style}; verify P99 < 30ms before expanding traffic, or run wrangler rollback.`;
}

export function EvalPlayground({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const defaultPrompt = zh
    ? '请把以下边缘网关告警整理成 3 条可执行排障步骤，并给出回滚 CLI 命令。'
    : 'Summarize this edge gateway alert into 3 actionable triage steps and a rollback CLI command.';

  const [modelA, setModelA] = useState<ModelChoice>('GPT-5');
  const [modelB, setModelB] = useState<ModelChoice>('Claude 4.5');
  const [temperature, setTemperature] = useState(0.2);
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [runCount, setRunCount] = useState(1);
  const [vote, setVote] = useState<'A' | 'B' | 'tie' | null>(null);
  const [blindMode, setBlindMode] = useState(false);
  const snapSeqRef = useRef(2);
  const [snapshots, setSnapshots] = useState<EvalSnapshot[]>([
    {
      id: 'snap-1',
      version: 'prompt-v1',
      winner: 'B',
      vote: 'B',
      scoreA: computeScore('GPT-5', defaultPrompt, 0.2),
      scoreB: computeScore('Claude 4.5', defaultPrompt, 0.2),
      modelA: 'GPT-5',
      modelB: 'Claude 4.5',
      prompt: defaultPrompt,
      temperature: 0.2,
    },
  ]);

  const scoreA = computeScore(modelA, prompt, temperature);
  const scoreB = computeScore(modelB, prompt, temperature);

  const changeModelA = (m: ModelChoice) => {
    setModelA(m);
    setVote(null);
  };

  const changeModelB = (m: ModelChoice) => {
    setModelB(m);
    setVote(null);
  };

  const changeTemp = (t: number) => {
    setTemperature(t);
    setVote(null);
  };

  const changePrompt = (p: string) => {
    setPrompt(p);
    setVote(null);
  };

  const runComparison = () => {
    setRunCount((c) => c + 1);
    setVote(null);
  };

  const saveSnapshot = () => {
    const seq = snapSeqRef.current;
    snapSeqRef.current += 1;
    const autoWinner: 'A' | 'B' | 'tie' =
      scoreA === scoreB ? 'tie' : scoreA > scoreB ? 'A' : 'B';
    setSnapshots((prev) => [
      {
        id: `snap-${seq}`,
        version: `prompt-v${seq}`,
        winner: vote ?? autoWinner,
        vote,
        scoreA,
        scoreB,
        modelA,
        modelB,
        prompt,
        temperature,
      },
      ...prev,
    ]);
  };

  const restoreSnapshot = (s: EvalSnapshot) => {
    setModelA(s.modelA);
    setModelB(s.modelB);
    setPrompt(s.prompt);
    setTemperature(s.temperature);
    setVote(s.vote);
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
                onChange={(e) => changeTemp(Number(e.target.value))}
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
            onChange={(e) => changePrompt(e.target.value)}
            rows={2}
            value={prompt}
          />
        </div>

        <div className="pm-eval-cols">
          {[
            {
              side: 'A' as const,
              model: modelA,
              setModel: changeModelA,
              score: scoreA,
            },
            {
              side: 'B' as const,
              model: modelB,
              setModel: changeModelB,
              score: scoreB,
            },
          ].map((col) => (
            <article className="pm-card" key={col.side}>
              <div className="pm-card__actions">
                <div className="pm-pill-group">
                  <span className="pm-badge pm-badge--accent">
                    {blindMode ? `Candidate ${col.side}` : col.model}
                  </span>
                  {!blindMode && (
                    <span className="pm-badge tabular-nums">
                      {modelMeta[col.model].latency}ms ·{' '}
                      {modelMeta[col.model].cost}
                    </span>
                  )}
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

              <p className="pm-mail-body">
                {buildOutput(col.model, prompt, temperature, locale)}
              </p>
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
              <button
                className="pm-pill tabular-nums"
                key={s.id}
                onClick={() => restoreSnapshot(s)}
                title={s.prompt}
                type="button"
              >
                {s.version}: {s.winner} ({s.scoreA}/{s.scoreB})
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
