import { useMemo, useState } from 'react';
import {
  filterResearchItems,
  type ResearchItem,
} from '../lib/domain-workbenches';
import type { Locale } from '../lib/preferences';

const researchSeed: ResearchItem[] = [
  {
    id: 'rp-1',
    kind: 'paper',
    title: 'Deterministic Token Budgets for Multi-Agent Evaluation',
    venue: 'Trans. Synthetic Systems (Q1)',
    year: 2026,
    impactFactor: 9.2,
    citations: 148,
    familyCount: 1,
    excerpt:
      'Section 3.2: Bounding verification latency under strict token quotas reduces variance by 41% on synthetic suites.',
  },
  {
    id: 'rp-2',
    kind: 'patent',
    title: 'Zero-Copy Ring Buffer for Heterogeneous Telemetry (INV-2026-041)',
    venue: 'EP / US / CN Family · example.invalid',
    year: 2025,
    impactFactor: 6.5,
    citations: 34,
    familyCount: 7,
    excerpt:
      'Claim 1: A non-blocking dual-index ring buffer decoupling browser capture threads from storage serialization.',
    claims: [
      'Claim 1a · Ring Buffer',
      'Dual-index lock-free queue',
      'Claim 1b · Fail-safe Drop',
      'Non-blocking drop on overflow',
    ],
  },
  {
    id: 'rp-3',
    kind: 'paper',
    title: 'Perceptual Contrast Stability Across Adaptive Dark Surfaces',
    venue: 'HCI Design Science (Q1)',
    year: 2026,
    impactFactor: 7.8,
    citations: 92,
    familyCount: 1,
    excerpt:
      'Section 4.1: Maintaining >= 4.5:1 luminance ratios across surface tiers prevents fatigue during 4-hour console sessions.',
  },
  {
    id: 'rp-4',
    kind: 'patent',
    title: 'Adaptive Spatial Tile Prefetching Over Unreliable Links',
    venue: 'WO-0000-INV · example.invalid',
    year: 2024,
    impactFactor: 4.3,
    citations: 19,
    familyCount: 4,
    excerpt:
      'Claim 3: Predictive viewport frustum caching with automatic SVG wireframe fallback when WebGL context is lost.',
    claims: [
      'Claim 3a · Frustum Prefetch',
      'Viewport tile prefetch over lossy links',
      'Claim 3b · SVG Fallback',
      'Automatic vector fallback on WebGL loss',
    ],
  },
];

const claimChartById: Record<
  string,
  { claim: string; target: string; priorArt: string; match: string }[]
> = {
  'rp-2': [
    {
      claim: 'Claim 1a · Ring Buffer',
      target: 'Dual-index lock-free queue',
      priorArt: 'Single-lock FIFO (INV-2019-008)',
      match: 'Novel',
    },
    {
      claim: 'Claim 1b · Fail-safe Drop',
      target: 'Non-blocking drop on overflow',
      priorArt: 'Blocking backpressure',
      match: 'Distinct',
    },
  ],
  'rp-4': [
    {
      claim: 'Claim 3a · Frustum Prefetch',
      target: 'Viewport tile prefetch over lossy links',
      priorArt: 'Fixed zoom-level cache (INV-2020-114)',
      match: 'Novel',
    },
    {
      claim: 'Claim 3b · SVG Fallback',
      target: 'Automatic vector fallback on WebGL loss',
      priorArt: 'Static error banner only',
      match: 'Distinct',
    },
  ],
};

export function ResearchPatentWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [query, setQuery] = useState<string>('');
  const [kind, setKind] = useState<'all' | 'paper' | 'patent'>('all');
  const [minImpact, setMinImpact] = useState<number>(0);
  const [activeId, setActiveId] = useState<string>(researchSeed[0].id);
  const [notesById, setNotesById] = useState<Record<string, string[]>>({
    'rp-1': ['Key takeaway: 41% variance reduction on token-bounded runs.'],
  });
  const [draftNote, setDraftNote] = useState<string>('');
  const [archivedIds, setArchivedIds] = useState<Set<string>>(
    () => new Set(['rp-1']),
  );

  const results = useMemo(
    () => filterResearchItems(researchSeed, query, kind, minImpact),
    [query, kind, minImpact],
  );
  const activeItem =
    results.find((r) => r.id === activeId) ?? results[0] ?? null;
  const activeClaims = activeItem ? (claimChartById[activeItem.id] ?? []) : [];

  const addNote = () => {
    const clean = draftNote.trim();
    if (!clean || !activeItem) return;
    setNotesById((prev) => ({
      ...prev,
      [activeItem.id]: [...(prev[activeItem.id] ?? []), clean],
    }));
    setDraftNote('');
  };

  const toggleArchive = (id: string) => {
    setArchivedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section
      aria-label={
        zh ? '科研与专利检索阅读工作台' : 'Research & Patent Workbench'
      }
      className="pm-workbench"
    >
      <header className="pm-workbench__head">
        <div>
          <h2 className="pm-workbench__title">
            {zh
              ? '学术文献、专利权利要求与期刊情报台'
              : 'Research, Patent Claim Chart & Journal Desk'}
          </h2>
          <p className="pm-workbench__sub tabular-nums">
            {zh
              ? `命中 ${results.length} 条 · 已归档素材 ${archivedIds.size} 份 · 合成数据`
              : `${results.length} matches · ${archivedIds.size} archived clips · synthetic`}
          </p>
        </div>
        <div className="pm-pill-group">
          {(['all', 'paper', 'patent'] as const).map((k) => (
            <button
              aria-pressed={kind === k}
              className="pm-pill"
              key={k}
              onClick={() => setKind(k)}
              type="button"
            >
              {k === 'all'
                ? zh
                  ? '全部来源'
                  : 'All'
                : k === 'paper'
                  ? zh
                    ? '学术论文'
                    : 'Papers'
                  : zh
                    ? '专利族'
                    : 'Patents'}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-panel">
        <div className="pm-card__actions">
          <input
            aria-label={zh ? '多源文献与专利搜索' : 'Search papers and patents'}
            className="pm-input"
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              zh
                ? '检索标题、权利要求或期刊指标...'
                : 'Search titles, claims, or venues...'
            }
            type="search"
            value={query}
          />
          <label className="pm-dag-stage tabular-nums">
            IF ≥ {minImpact.toFixed(1)}
            <input
              max={9}
              min={0}
              onChange={(e) => setMinImpact(Number(e.target.value))}
              step={1}
              type="range"
              value={minImpact}
            />
          </label>
        </div>
      </div>

      <div className="pm-eval-cols">
        <div className="pm-panel">
          <div className="pm-chunk-list">
            {results.length === 0 ? (
              <p className="pm-dag-stage">
                {zh
                  ? '没有匹配的文献或专利，请调整筛选条件。'
                  : 'No matching papers or patents. Adjust your filters.'}
              </p>
            ) : (
              results.map((item) => (
                <button
                  aria-pressed={activeItem?.id === item.id}
                  className="pm-card pm-console-item"
                  key={item.id}
                  onClick={() => setActiveId(item.id)}
                  type="button"
                >
                  <div className="pm-card__actions">
                    <strong>{item.title}</strong>
                    <span className="pm-badge pm-badge--accent tabular-nums">
                      IF {item.impactFactor.toFixed(1)}
                    </span>
                  </div>
                  <span className="pm-dag-stage tabular-nums">
                    {item.venue} · {item.year} ·{' '}
                    {zh ? `被引 ${item.citations}` : `${item.citations} cites`}{' '}
                    ·{' '}
                    {zh
                      ? `同族 ${item.familyCount}`
                      : `Family ${item.familyCount}`}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="pm-panel">
          {activeItem ? (
            <>
              <div className="pm-card__actions">
                <strong>
                  {zh
                    ? '双栏 PDF 阅读与标注笔记'
                    : 'Split Reader & Annotations'}
                </strong>
                <button
                  aria-pressed={archivedIds.has(activeItem.id)}
                  className="pm-pill"
                  onClick={() => toggleArchive(activeItem.id)}
                  type="button"
                >
                  {archivedIds.has(activeItem.id)
                    ? zh
                      ? '已归档至素材库'
                      : 'Archived'
                    : zh
                      ? '采集归档'
                      : 'Clip to Archive'}
                </button>
              </div>

              <div className="pm-card">
                <strong>{activeItem.title}</strong>
                <p className="pm-mail-body">{activeItem.excerpt}</p>
              </div>

              <div className="pm-chunk-list">
                {(notesById[activeItem.id] ?? []).map((note, idx) => (
                  <div className="pm-card" key={idx}>
                    <span className="pm-dag-stage">
                      #{idx + 1} · {note}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pm-card__actions">
                <input
                  aria-label={zh ? '新增阅读批注' : 'Add annotation note'}
                  className="pm-input"
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder={
                    zh ? '输入批注或引证笔记...' : 'Add reading note...'
                  }
                  type="text"
                  value={draftNote}
                />
                <button
                  className="pm-btn pm-btn--primary"
                  onClick={addNote}
                  type="button"
                >
                  {zh ? '添加批注' : 'Add Note'}
                </button>
              </div>
            </>
          ) : (
            <p className="pm-dag-stage">
              {zh
                ? '当前无选中条目，清空检索词后即可阅读与批注。'
                : 'No item selected. Clear filters to read and annotate.'}
            </p>
          )}
        </div>
      </div>

      <div className="pm-panel">
        <strong>
          {zh
            ? '专利权利要求对照表 (Claim Chart)'
            : 'Patent Claim Chart Comparison'}
        </strong>
        {activeClaims.length === 0 ? (
          <p className="pm-dag-stage">
            {zh
              ? '当前条目无专利权利要求对照表；请选择专利条目查看对应 Claim Chart。'
              : 'No patent claim chart for the selected item; select a patent entry to compare claims.'}
          </p>
        ) : (
          <div
            aria-label={zh ? '权利要求对照表' : 'Claim chart table'}
            className="pm-table-wrap"
            role="region"
            tabIndex={0}
          >
            <table className="pm-table">
              <thead>
                <tr>
                  <th>{zh ? '权利要求要素' : 'Claim Element'}</th>
                  <th>{zh ? '目标方案' : 'Target Feature'}</th>
                  <th>{zh ? '对比文件 (Prior Art)' : 'Prior Art'}</th>
                  <th>{zh ? '比对结论' : 'Assessment'}</th>
                </tr>
              </thead>
              <tbody>
                {activeClaims.map((row) => (
                  <tr key={row.claim}>
                    <td>{row.claim}</td>
                    <td>{row.target}</td>
                    <td>{row.priorArt}</td>
                    <td>
                      <span className="pm-badge pm-badge--ok">{row.match}</span>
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
