import { useState } from 'react';
import {
  filterDuplicateGroups,
  type DuplicateGroup,
} from '../lib/ops-workbench';
import type { Locale } from '../lib/preferences';

type AiTab = 'cost' | 'lineage' | 'recipe' | 'dedup';

interface ProviderChannel {
  id: string;
  endpoint: string;
  model: string;
  tokensK: number;
  costUsd: number;
  p95Ms: number;
  enabled: boolean;
}

const initialChannels: ProviderChannel[] = [
  {
    id: 'ch-1',
    endpoint: 'openai-proxy.example.invalid',
    model: 'gpt-5-mini',
    tokensK: 1420,
    costUsd: 18.42,
    p95Ms: 610,
    enabled: true,
  },
  {
    id: 'ch-2',
    endpoint: 'anthropic-edge.example.invalid',
    model: 'claude-4.5-sonnet',
    tokensK: 980,
    costUsd: 24.15,
    p95Ms: 740,
    enabled: true,
  },
  {
    id: 'ch-3',
    endpoint: 'local-vllm.example.invalid',
    model: 'qwen-32b-awq',
    tokensK: 3180,
    costUsd: 4.8,
    p95Ms: 290,
    enabled: false,
  },
];

const entityNodes = [
  {
    id: 'ent-1',
    label: 'DesignTokenSpec',
    type: 'Concept',
    relations: ['governs → ThemeContract', 'validatedBy → ContrastGate'],
  },
  {
    id: 'ent-2',
    label: 'ThemeContract',
    type: 'Policy',
    relations: ['binds → data-w-theme', 'enforcedIn → TemplateCI'],
  },
  {
    id: 'ent-3',
    label: 'ContrastGate',
    type: 'Validator',
    relations: ['checks → WCAG-AA-4.5', 'blocks → ReleasePipeline'],
  },
];

const initialDuplicates: DuplicateGroup[] = [
  {
    id: 'dup-1',
    similarityPct: 98,
    hash: 'phash:9f4a21c8',
    primaryName: 'hero-frame-01.png',
    duplicateName: 'hero-frame-01-reencode.png',
    resolution: 'pending',
  },
  {
    id: 'dup-2',
    similarityPct: 91,
    hash: 'phash:3c8e70b2',
    primaryName: 'diagram-mesh.png',
    duplicateName: 'diagram-mesh-crop.png',
    resolution: 'pending',
  },
  {
    id: 'dup-3',
    similarityPct: 79,
    hash: 'phash:7a11d4f0',
    primaryName: 'sample-card-light.png',
    duplicateName: 'sample-card-zoom.png',
    resolution: 'pending',
  },
];

export function AiLineageInspector({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [tab, setTab] = useState<AiTab>('cost');
  const [channels, setChannels] = useState<ProviderChannel[]>(initialChannels);
  const [selectedEntityId, setSelectedEntityId] = useState(entityNodes[0].id);
  const [minSim, setMinSim] = useState<number>(85);
  const [dupGroups, setDupGroups] =
    useState<DuplicateGroup[]>(initialDuplicates);

  const selectedEntity =
    entityNodes.find((e) => e.id === selectedEntityId) ?? entityNodes[0];
  const visibleDups = filterDuplicateGroups(dupGroups, minSim);

  return (
    <section
      aria-label={
        zh
          ? 'AI 成本、血缘图谱与查重台'
          : 'AI Cost, Lineage & Duplicate Inspector'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <h1 className="pm-bar__title">
          {zh
            ? 'AI 成本日志、数据血缘与查重台'
            : 'AI Cost Logs, Lineage & Dedup Studio'}
        </h1>
        <div className="pm-pill-group">
          {(
            [
              { id: 'cost', label: zh ? 'Provider 成本' : 'Provider Cost' },
              {
                id: 'lineage',
                label: zh ? '清洗血缘与图谱' : 'Lineage & Graph',
              },
              { id: 'recipe', label: zh ? '配方与 Agent 树' : 'Recipe & Tree' },
              { id: 'dedup', label: zh ? '图像查重比对' : 'Image Dedup' },
            ] as const
          ).map((item) => (
            <button
              aria-pressed={tab === item.id}
              className="pm-pill"
              key={item.id}
              onClick={() => setTab(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-billing-body">
        {tab === 'cost' && (
          <div
            aria-label={zh ? 'Provider 成本日志表' : 'Provider cost logs table'}
            className="pm-table-scroll"
            role="region"
            tabIndex={0}
          >
            <table className="pm-md-table">
              <thead>
                <tr>
                  <th>{zh ? '脱敏渠道端点' : 'Channel Endpoint'}</th>
                  <th>{zh ? '模型' : 'Model'}</th>
                  <th>Tokens (k)</th>
                  <th>{zh ? '成本 (USD)' : 'Cost (USD)'}</th>
                  <th>P95 (ms)</th>
                  <th>{zh ? '状态' : 'State'}</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((ch) => (
                  <tr key={ch.id}>
                    <td>{ch.endpoint}</td>
                    <td>{ch.model}</td>
                    <td className="tabular-nums">{ch.tokensK}</td>
                    <td className="tabular-nums">${ch.costUsd.toFixed(2)}</td>
                    <td className="tabular-nums">{ch.p95Ms}</td>
                    <td>
                      <button
                        aria-pressed={ch.enabled}
                        className="pm-btn"
                        onClick={() =>
                          setChannels((prev) =>
                            prev.map((c) =>
                              c.id === ch.id
                                ? { ...c, enabled: !c.enabled }
                                : c,
                            ),
                          )
                        }
                        type="button"
                      >
                        {ch.enabled
                          ? zh
                            ? '已启用'
                            : 'Enabled'
                          : zh
                            ? '已停用'
                            : 'Disabled'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'lineage' && (
          <div className="pm-eval-cols">
            <div className="pm-panel">
              <strong>
                {zh
                  ? '文档解析 → 清洗 → 血缘流水线'
                  : 'Parse → Clean → Lineage'}
              </strong>
              <div className="pm-chunk-list">
                {[
                  {
                    stage: '01 Ingest',
                    detail: 'raw-corpus.parquet · 12,400 docs',
                  },
                  {
                    stage: '02 Clean & PII Scrub',
                    detail: 'redacted 412 emails → example.invalid',
                  },
                  {
                    stage: '03 MinHash Dedup',
                    detail: 'dropped 1,180 near-duplicates (9.5%)',
                  },
                  {
                    stage: '04 Vector Index',
                    detail: '11,220 chunks · snapshot v2026.12.05',
                  },
                ].map((step) => (
                  <div className="pm-card" key={step.stage}>
                    <strong>{step.stage}</strong>
                    <div className="pm-dag-stage tabular-nums">
                      {step.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pm-panel">
              <strong>
                {zh
                  ? '概念实体关系图谱浏览器'
                  : 'Concept Entity Graph Explorer'}
              </strong>
              <div className="pm-pill-group">
                {entityNodes.map((ent) => (
                  <button
                    aria-pressed={ent.id === selectedEntity.id}
                    className="pm-pill"
                    key={ent.id}
                    onClick={() => setSelectedEntityId(ent.id)}
                    type="button"
                  >
                    {ent.label}
                  </button>
                ))}
              </div>
              <div className="pm-card">
                <div className="pm-card__actions">
                  <strong>{selectedEntity.label}</strong>
                  <span className="pm-badge pm-badge--accent">
                    {selectedEntity.type}
                  </span>
                </div>
                <div className="pm-chunk-list">
                  {selectedEntity.relations.map((rel) => (
                    <code
                      className="pm-md-inline-code pm-console-code"
                      key={rel}
                    >
                      {rel}
                    </code>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'recipe' && (
          <div className="pm-eval-cols">
            <div className="pm-panel">
              <strong>
                {zh ? '模型基准配方对比' : 'Model Benchmark Recipe Diff'}
              </strong>
              <div
                aria-label={
                  zh ? '模型基准配方对比表' : 'Model benchmark recipe table'
                }
                className="pm-table-scroll"
                role="region"
                tabIndex={0}
              >
                <table className="pm-md-table">
                  <thead>
                    <tr>
                      <th>{zh ? '配方' : 'Recipe'}</th>
                      <th>Pass@1</th>
                      <th>P99 (ms)</th>
                      <th>$/1M tok</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>sft-v3-lora16</td>
                      <td className="tabular-nums">84.2%</td>
                      <td className="tabular-nums">420</td>
                      <td className="tabular-nums">$0.85</td>
                    </tr>
                    <tr>
                      <td>dpo-v4-full</td>
                      <td className="tabular-nums">88.9%</td>
                      <td className="tabular-nums">510</td>
                      <td className="tabular-nums">$1.20</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pm-panel">
              <strong>
                {zh ? 'Agent 会话对象树检查器' : 'Agent Session Object Tree'}
              </strong>
              <details className="pm-tool-card" open>
                <summary>Session #sess-904 · 3 turns · 1.42s</summary>
                <div className="pm-tool-card__body">
                  <details open>
                    <summary>Turn 1 → ToolCall: query_lineage (180ms)</summary>
                    <code className="pm-md-inline-code pm-console-code">
                      artifact://lineage/snapshot-2026-12-05.json (14.2 KB)
                    </code>
                  </details>
                  <details>
                    <summary>Turn 2 → ToolCall: verify_contrast (42ms)</summary>
                    <code className="pm-md-inline-code pm-console-code">
                      result: WCAG AA PASS (ratio 7.4:1)
                    </code>
                  </details>
                </div>
              </details>
            </div>
          </div>
        )}

        {tab === 'dedup' && (
          <div className="pm-panel">
            <div className="pm-card__actions">
              <strong>
                {zh ? '图像感知哈希查重比对' : 'Perceptual-Hash Image Dedup'}
              </strong>
              <label className="pm-pill-group tabular-nums">
                <span>
                  {zh ? '相似度阈值' : 'Min Similarity'}: {minSim}%
                </span>
                <input
                  aria-label={
                    zh ? '相似度阈值' : 'Minimum similarity threshold'
                  }
                  max={99}
                  min={70}
                  onChange={(e) => setMinSim(Number(e.target.value))}
                  type="range"
                  value={minSim}
                />
              </label>
            </div>

            {visibleDups.length === 0 ? (
              <div className="pm-card pm-card__actions" role="status">
                <span>
                  {zh
                    ? `当前阈值 ${minSim}% 下无待审核重复簇。`
                    : `No duplicate clusters above ${minSim}% similarity.`}
                </span>
                <button
                  className="pm-btn pm-btn--primary"
                  onClick={() => setMinSim(80)}
                  type="button"
                >
                  {zh ? '降低阈值至 80%' : 'Lower Threshold to 80%'}
                </button>
              </div>
            ) : (
              <div className="pm-chunk-list">
                {visibleDups.map((g) => (
                  <div className="pm-card pm-card__actions" key={g.id}>
                    <div>
                      <strong>
                        {g.primaryName} ↔ {g.duplicateName}
                      </strong>
                      <div className="pm-dag-stage tabular-nums">
                        {g.hash} · {g.similarityPct}% · {g.resolution}
                      </div>
                    </div>
                    <div className="pm-pill-group">
                      <button
                        className="pm-btn"
                        onClick={() =>
                          setDupGroups((prev) =>
                            prev.map((item) =>
                              item.id === g.id
                                ? { ...item, resolution: 'keep_primary' }
                                : item,
                            ),
                          )
                        }
                        type="button"
                      >
                        {zh ? '保留原图' : 'Keep Primary'}
                      </button>
                      <button
                        className="pm-btn pm-btn--primary"
                        onClick={() =>
                          setDupGroups((prev) =>
                            prev.map((item) =>
                              item.id === g.id
                                ? { ...item, resolution: 'archived' }
                                : item,
                            ),
                          )
                        }
                        type="button"
                      >
                        {zh ? '归档重复项' : 'Archive Duplicate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
