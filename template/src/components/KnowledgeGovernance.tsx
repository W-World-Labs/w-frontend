import { useMemo, useRef, useState } from 'react';
import type { Locale } from '../lib/preferences';

type DocStatus = 'indexed' | 'parsing' | 'review';
type ChunkQuality = 'healthy' | 'duplicate' | 'stale';

interface KbChunk {
  id: string;
  section: string;
  tokens: number;
  quality: ChunkQuality;
  enabled: boolean;
  text: { 'zh-CN': string; en: string };
}

interface KbDocument {
  id: string;
  name: string;
  parser: 'Markdown AST' | 'PDF OCR' | 'CSV Schema';
  status: DocStatus;
  freshness: number;
  chunks: KbChunk[];
}

const initialDocs: KbDocument[] = [
  {
    id: 'doc-1',
    name: 'docs/design-language.md',
    parser: 'Markdown AST',
    status: 'indexed',
    freshness: 98,
    chunks: [
      {
        id: 'ck-101',
        section: '§2 Tokens & Contrast',
        tokens: 248,
        quality: 'healthy',
        enabled: true,
        text: {
          'zh-CN':
            '所有正文与交互标签在浅色与暗色主题下均需满足 WCAG AA >= 4.5:1 对比度。',
          en: 'All body copy and interactive labels must achieve WCAG AA >= 4.5:1 in both themes.',
        },
      },
      {
        id: 'ck-102',
        section: '§4 Surface Elevation',
        tokens: 194,
        quality: 'healthy',
        enabled: true,
        text: {
          'zh-CN':
            '采用四级表面景深（canvas / surface / subtle / raised）与细 1px 边界。',
          en: 'Use four surface elevation tiers (canvas, surface, subtle, raised) with 1px hairlines.',
        },
      },
    ],
  },
  {
    id: 'doc-2',
    name: 'deploy/edge-runbook-2025.pdf',
    parser: 'PDF OCR',
    status: 'review',
    freshness: 64,
    chunks: [
      {
        id: 'ck-201',
        section: 'Page 4 · Rollback',
        tokens: 312,
        quality: 'duplicate',
        enabled: true,
        text: {
          'zh-CN': '生产异常时通过 wrangler rollback 回退至上一不可变快照。',
          en: 'Roll back production incidents to the prior immutable snapshot via wrangler rollback.',
        },
      },
      {
        id: 'ck-202',
        section: 'Page 9 · Legacy Node 20',
        tokens: 276,
        quality: 'stale',
        enabled: true,
        text: {
          'zh-CN': '旧版部署脚本使用 Node 20 运行时（已由 Node 24 基线替代）。',
          en: 'Legacy deployment script references Node 20 runtime (superseded by Node 24 baseline).',
        },
      },
    ],
  },
  {
    id: 'doc-3',
    name: 'telemetry/slo-thresholds.csv',
    parser: 'CSV Schema',
    status: 'parsing',
    freshness: 91,
    chunks: [
      {
        id: 'ck-301',
        section: 'Rows 1–120',
        tokens: 410,
        quality: 'healthy',
        enabled: true,
        text: {
          'zh-CN':
            '核心接口 P99 < 30ms，错误率上限 0.05%，缓存命中率下限 92%。',
          en: 'Core API P99 < 30ms, error ceiling 0.05%, cache hit floor 92%.',
        },
      },
    ],
  },
];

export function KnowledgeGovernance({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [docs, setDocs] = useState<KbDocument[]>(initialDocs);
  const [statusFilter, setStatusFilter] = useState<'all' | DocStatus>('all');
  const [selectedDocId, setSelectedDocId] = useState<string>('doc-2');
  const [retrievalQuery, setRetrievalQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const visibleDocs = useMemo(
    () =>
      docs.filter((d) =>
        statusFilter === 'all' ? true : d.status === statusFilter,
      ),
    [docs, statusFilter],
  );
  const activeDoc =
    visibleDocs.find((d) => d.id === selectedDocId) ?? visibleDocs[0] ?? null;

  const retrievalHits = useMemo(() => {
    const q = retrievalQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: { docName: string; chunk: KbChunk }[] = [];
    for (const d of docs) {
      for (const c of d.chunks) {
        if (!c.enabled) continue;
        const text =
          `${d.name} ${c.section} ${c.text['zh-CN']} ${c.text.en}`.toLowerCase();
        if (text.includes(q)) hits.push({ docName: d.name, chunk: c });
      }
    }
    return hits;
  }, [docs, retrievalQuery]);

  const addUploadedDoc = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    const isPdf = f.name.toLowerCase().endsWith('.pdf');
    const isCsv = f.name.toLowerCase().endsWith('.csv');
    const id = `doc-${docs.length + 1}`;

    let chunks: KbChunk[];
    if (isPdf) {
      chunks = [
        {
          id: `ck-${docs.length + 1}01`,
          section: 'PDF OCR Queue',
          tokens: Math.max(40, Math.round(f.size / 12)),
          quality: 'stale',
          enabled: false,
          text: {
            'zh-CN': `${f.name} 为二进制 PDF，需服务端 OCR 提取文本后启用召回。`,
            en: `${f.name} is a binary PDF; awaiting server-side OCR extraction before retrieval.`,
          },
        },
      ];
    } else {
      let rawContent: string;
      try {
        rawContent = (await f.text()).trim();
      } catch {
        rawContent = '';
      }
      const chunkSize = 800;
      const slices: string[] = [];
      for (let pos = 0; pos < rawContent.length; pos += chunkSize) {
        slices.push(rawContent.slice(pos, pos + chunkSize));
      }
      if (slices.length === 0) {
        slices.push(f.name);
      }
      chunks = slices.map((slice, idx) => ({
        id: `ck-${docs.length + 1}-${idx + 1}`,
        section: `§${idx + 1} Parsed`,
        tokens: Math.max(20, Math.round(slice.length / 4)),
        quality: 'healthy',
        enabled: true,
        text: { 'zh-CN': slice, en: slice },
      }));
    }

    const newDoc: KbDocument = {
      id,
      name: f.name,
      parser: isCsv ? 'CSV Schema' : isPdf ? 'PDF OCR' : 'Markdown AST',
      status: isPdf ? 'review' : 'indexed',
      freshness: isPdf ? 60 : 100,
      chunks,
    };
    setDocs((prev) => [newDoc, ...prev]);
    setSelectedDocId(id);
    setStatusFilter('all');
    setNotice(
      isPdf
        ? zh
          ? `已登记 PDF 等待 OCR：${f.name}`
          : `Queued PDF for OCR: ${f.name}`
        : zh
          ? `已解析为 ${chunks.length} 个切片：${f.name}`
          : `Parsed into ${chunks.length} chunk(s): ${f.name}`,
    );
  };

  const deduplicateDoc = (docId: string) => {
    setDocs((prev) =>
      prev.map((d) => {
        if (d.id !== docId) return d;
        const cleaned = d.chunks.map((c) =>
          c.quality === 'duplicate' ? { ...c, quality: 'healthy' as const } : c,
        );
        const hasIssue = cleaned.some((c) => c.quality !== 'healthy');
        return {
          ...d,
          status: hasIssue ? 'review' : 'indexed',
          freshness: Math.min(100, d.freshness + 18),
          chunks: cleaned,
        };
      }),
    );
    setNotice(
      zh ? '已完成重复切片去重合并' : 'Duplicate chunks merged & deduplicated',
    );
  };

  const rechunkDoc = (docId: string) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              status: 'indexed',
              freshness: 99,
              chunks: d.chunks.map((c) => ({ ...c, quality: 'healthy' })),
            }
          : d,
      ),
    );
    setNotice(
      zh
        ? '已按 512-token 语义窗口重新切片并刷新向量'
        : 'Re-chunked with 512-token semantic window',
    );
  };

  const toggleChunk = (docId: string, chunkId: string) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              chunks: d.chunks.map((c) =>
                c.id === chunkId ? { ...c, enabled: !c.enabled } : c,
              ),
            }
          : d,
      ),
    );
  };

  return (
    <section
      aria-label={zh ? '知识库解析与治理' : 'Knowledge Base & Governance'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? '知识库解析、切片与治理'
              : 'KB Parsing, Chunking & Governance'}
          </h1>
          <div className="pm-pill-group">
            {(
              [
                { id: 'all', label: zh ? '全部' : 'All' },
                { id: 'indexed', label: zh ? '已索引' : 'Indexed' },
                { id: 'parsing', label: zh ? '解析中' : 'Parsing' },
                { id: 'review', label: zh ? '需治理' : 'Needs Review' },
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
        </div>

        <div className="pm-pill-group">
          <input
            aria-label={zh ? '上传知识库文档' : 'Upload KB document'}
            hidden
            onChange={(e) => {
              void addUploadedDoc(e.target.files);
              e.target.value = '';
            }}
            ref={fileRef}
            type="file"
          />
          <button
            className="pm-btn pm-btn--primary"
            onClick={() => fileRef.current?.click()}
            type="button"
          >
            {zh ? '+ 导入文档解析' : '+ Ingest Document'}
          </button>
        </div>
      </header>

      <div className="pm-inbox-grid">
        <div className="pm-mail-list">
          {visibleDocs.map((doc) => (
            <button
              aria-pressed={activeDoc?.id === doc.id}
              className="pm-mail-item"
              key={doc.id}
              onClick={() => setSelectedDocId(doc.id)}
              type="button"
            >
              <div className="pm-mail-item__top">
                <span>{doc.parser}</span>
                <span className="tabular-nums">
                  {doc.chunks.length} {zh ? '切片' : 'chunks'}
                </span>
              </div>
              <strong>{doc.name}</strong>
              <div className="pm-pill-group">
                <span
                  className={`pm-badge ${
                    doc.status === 'indexed'
                      ? 'pm-badge--ok'
                      : doc.status === 'review'
                        ? 'pm-badge--warn'
                        : 'pm-badge--accent'
                  }`}
                >
                  {doc.status === 'indexed'
                    ? zh
                      ? '已索引'
                      : 'Indexed'
                    : doc.status === 'review'
                      ? zh
                        ? '需治理'
                        : 'Needs Review'
                      : zh
                        ? '解析中'
                        : 'Parsing'}
                </span>
                <span className="pm-badge tabular-nums">
                  {zh
                    ? `新鲜度 ${doc.freshness}%`
                    : `Freshness ${doc.freshness}%`}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="pm-mail-reader">
          {activeDoc ? (
            <>
              <div className="pm-kb-top">
                <div className="pm-card__actions">
                  <strong>{activeDoc.name}</strong>
                  <div className="pm-pill-group">
                    <button
                      className="pm-btn"
                      onClick={() => deduplicateDoc(activeDoc.id)}
                      type="button"
                    >
                      {zh ? '去重合并' : 'Deduplicate'}
                    </button>
                    <button
                      className="pm-btn pm-btn--primary"
                      onClick={() => rechunkDoc(activeDoc.id)}
                      type="button"
                    >
                      {zh ? '重新切片' : 'Re-chunk'}
                    </button>
                  </div>
                </div>

                {notice && (
                  <span className="pm-badge pm-badge--ok" role="status">
                    {notice}
                  </span>
                )}

                <div className="pm-chunk-list">
                  {activeDoc.chunks.map((chunk) => (
                    <article
                      className="pm-card"
                      data-disabled={!chunk.enabled}
                      key={chunk.id}
                    >
                      <div className="pm-card__actions">
                        <div className="pm-pill-group">
                          <span className="pm-badge">{chunk.section}</span>
                          <span className="pm-badge tabular-nums">
                            {chunk.tokens} tok
                          </span>
                          <span
                            className={`pm-badge ${
                              chunk.quality === 'healthy'
                                ? 'pm-badge--ok'
                                : 'pm-badge--warn'
                            }`}
                          >
                            {chunk.quality === 'healthy'
                              ? zh
                                ? '质量通过'
                                : 'Healthy'
                              : chunk.quality === 'duplicate'
                                ? zh
                                  ? '重复片段'
                                  : 'Duplicate'
                                : zh
                                  ? '过期内容'
                                  : 'Stale'}
                          </span>
                        </div>
                        <button
                          aria-pressed={chunk.enabled}
                          className="pm-btn"
                          onClick={() => toggleChunk(activeDoc.id, chunk.id)}
                          type="button"
                        >
                          {chunk.enabled
                            ? zh
                              ? '召回已启用'
                              : 'Enabled'
                            : zh
                              ? '已屏蔽'
                              : 'Muted'}
                        </button>
                      </div>
                      <p className="pm-mail-body">{chunk.text[locale]}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="pm-kb-test">
                <input
                  aria-label={zh ? '召回命中测试' : 'Retrieval hit test'}
                  className="pm-input"
                  onChange={(e) => setRetrievalQuery(e.target.value)}
                  placeholder={
                    zh
                      ? '输入关键词测试 RAG 切片召回（如 rollback / WCAG / P99）...'
                      : 'Test RAG chunk retrieval (e.g. rollback, WCAG, P99)...'
                  }
                  value={retrievalQuery}
                />
                {retrievalQuery.trim() && (
                  <div className="pm-pill-group" role="status">
                    <span className="pm-badge pm-badge--accent tabular-nums">
                      {zh
                        ? `命中 ${retrievalHits.length} 条启用切片`
                        : `${retrievalHits.length} active chunk hit(s)`}
                    </span>
                    {retrievalHits.slice(0, 3).map((hit) => (
                      <span className="pm-badge" key={hit.chunk.id}>
                        {hit.docName} · {hit.chunk.section}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="pm-mail-body">
              {zh ? '当前筛选下无文档' : 'No documents match this filter'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
