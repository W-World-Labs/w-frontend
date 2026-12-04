import { useEffect, useRef, useState } from 'react';
import {
  formatFileSize,
  parseInlineMarkdown,
  parseMarkdownBlocks,
} from '../lib/markdown';
import type { Locale } from '../lib/preferences';

export interface ChatAttachment {
  id: string;
  name: string;
  size: number;
  kind: 'doc' | 'data' | 'image';
}

type LocalizedText = string | { 'zh-CN': string; en: string };

export interface ChatCitation {
  index: number;
  title: LocalizedText;
  source: string;
  snippet: LocalizedText;
}

export interface ChatToolCall {
  name: string;
  args: string;
  latencyMs: number;
  result: LocalizedText;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: LocalizedText;
  attachments?: ChatAttachment[];
  citations?: ChatCitation[];
  thinkingSteps?: LocalizedText[];
  toolCalls?: ChatToolCall[];
  stopped?: boolean;
  model?: string;
}

function resolveText(value: LocalizedText, locale: Locale): string {
  return typeof value === 'string' ? value : value[locale];
}

interface ChatThread {
  id: string;
  title: { 'zh-CN': string; en: string };
  updated: string;
  messages: ChatMessage[];
}

const initialThreads: ChatThread[] = [
  {
    id: 't1',
    title: { 'zh-CN': '边缘网关灰度发布方案', en: 'Edge Gateway Canary Plan' },
    updated: '14:02',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content: {
          'zh-CN': '结合当前遥测基线，输出一份零停机灰度切流与回滚方案。',
          en: 'Using the current telemetry baseline, draft a zero-downtime canary rollout and rollback plan.',
        },
        attachments: [
          { id: 'att-0', name: 'edge-baseline.csv', size: 18420, kind: 'data' },
        ],
      },
      {
        id: 'm-2',
        role: 'assistant',
        model: 'GPT-5',
        toolCalls: [
          {
            name: 'read_csv',
            args: 'file="edge-baseline.csv", cols=["p99","err_budget"]',
            latencyMs: 38,
            result: {
              'zh-CN': '200 OK · 142 行，P99=21.4ms，可用率 99.97%',
              en: '200 OK · 142 rows, P99=21.4ms, availability 99.97%',
            },
          },
          {
            name: 'kb_search',
            args: 'query="canary rollback", top_k=2',
            latencyMs: 54,
            result: {
              'zh-CN':
                '命中 docs/baseline.md §4.2 与 deploy/edge-runbook.md §2.1',
              en: 'Matched docs/baseline.md §4.2 and deploy/edge-runbook.md §2.1',
            },
          },
        ],
        thinkingSteps: [
          {
            'zh-CN': '解析 edge-baseline.csv（P99=21.4ms，错误预算 99.97%）',
            en: 'Parsed edge-baseline.csv (P99=21.4ms, error budget 99.97%)',
          },
          {
            'zh-CN': '核对 Cloudflare Pages & Workers 渐进切流规范 [1][2]',
            en: 'Verified Cloudflare Pages & Workers progressive rollout rules [1][2]',
          },
          {
            'zh-CN': '生成分阶段发布表与一键回滚命令',
            en: 'Generated staged rollout table and rollback commands',
          },
        ],
        content: {
          'zh-CN': [
            '### 分阶段切流策略',
            '建议按 **5% → 25% → 100%** 三阶段推进，每阶段观察 15 分钟错误率与尾延迟 [1]。',
            '',
            '| 阶段 | 流量比例 | P99 阈值 | 触发回滚条件 |',
            '| --- | --- | --- | --- |',
            '| Canary-1 | 5% | < 28 ms | 5xx > 0.05% |',
            '| Canary-2 | 25% | < 30 ms | 5xx > 0.05% |',
            '| Full | 100% | < 32 ms | 连续 2 分钟超限 |',
            '',
            '> 若任一区域节点缓存命中率低于 `92%`，应暂停扩量并保留旧版指针 [2]。',
            '',
            '```bash',
            'wrangler deployments list --name edge-gateway',
            'wrangler rollback --message "p99 latency regression"',
            '```',
          ].join('\n'),
          en: [
            '### Staged Rollout Strategy',
            'Advance across **5% → 25% → 100%** traffic stages, holding 15m per stage to verify error rate and tail latency [1].',
            '',
            '| Stage | Traffic | P99 Budget | Rollback Trigger |',
            '| --- | --- | --- | --- |',
            '| Canary-1 | 5% | < 28 ms | 5xx > 0.05% |',
            '| Canary-2 | 25% | < 30 ms | 5xx > 0.05% |',
            '| Full | 100% | < 32 ms | 2m sustained breach |',
            '',
            '> Pause expansion if any regional PoP cache hit ratio drops below `92%` and keep the previous deployment pointer warm [2].',
            '',
            '```bash',
            'wrangler deployments list --name edge-gateway',
            'wrangler rollback --message "p99 latency regression"',
            '```',
          ].join('\n'),
        },
        citations: [
          {
            index: 1,
            title: {
              'zh-CN': 'W-Frontend 发布门禁与灰度基线',
              en: 'W-Frontend Release Gates & Canary Baseline',
            },
            source: 'docs/baseline.md §4.2',
            snippet: {
              'zh-CN': '生产切流需以 5% 小流量验证 P99 与错误率后再全量推进。',
              en: 'Validate P99 latency and error rate at 5% traffic before expanding production rollout.',
            },
          },
          {
            index: 2,
            title: {
              'zh-CN': 'Cloudflare Edge 缓存与快速回滚指南',
              en: 'Cloudflare Edge Cache & Rapid Rollback Guide',
            },
            source: 'deploy/edge-runbook.md §2.1',
            snippet: {
              'zh-CN': '保留最近 3 个不可变部署快照，异常时可在 10 秒内回滚。',
              en: 'Retain the latest 3 immutable deployment snapshots for sub-10s rollbacks.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 't2',
    title: {
      'zh-CN': '前端设计令牌对比度审查',
      en: 'Design Token Contrast Audit',
    },
    updated: '11:30',
    messages: [
      {
        id: 'm-3',
        role: 'user',
        content: {
          'zh-CN': '核对暗色模式下正文与次要文字是否满足 WCAG AA 4.5:1。',
          en: 'Verify body and muted text contrast ratios in dark theme against WCAG AA 4.5:1.',
        },
      },
      {
        id: 'm-4',
        role: 'assistant',
        model: 'Claude 4.5',
        thinkingSteps: [
          {
            'zh-CN': '读取 tokens.css 暗色表面与文字令牌',
            en: 'Inspected dark surface and foreground tokens in tokens.css',
          },
          {
            'zh-CN': '计算相对亮度比值',
            en: 'Computed relative luminance contrast ratios',
          },
        ],
        content: {
          'zh-CN': [
            '### 对比度核对结果',
            '- 正文 `--w-color-text` 在 `--w-color-canvas` 上对比度为 **15.8:1**（AAA 级）[1]。',
            '- 次要文字 `--w-color-muted` 在 `--w-color-surface` 上为 **6.2:1**（AA 级）[1]。',
            '- 焦点环统一使用 `var(--w-color-accent)`，键盘导航清晰可见。',
          ].join('\n'),
          en: [
            '### Contrast Audit Results',
            '- Primary text `--w-color-text` on `--w-color-canvas` scores **15.8:1** (WCAG AAA) [1].',
            '- Muted text `--w-color-muted` on `--w-color-surface` scores **6.2:1** (WCAG AA) [1].',
            '- Focus rings consistently use `var(--w-color-accent)` for keyboard visibility.',
          ].join('\n'),
        },
        citations: [
          {
            index: 1,
            title: {
              'zh-CN': 'W Design 色彩与无障碍规范',
              en: 'W Design Color & Accessibility Spec',
            },
            source: 'docs/design-language.md §3',
            snippet: {
              'zh-CN':
                '所有正文与控件标签在浅色与暗色主题下均需满足 WCAG AA >= 4.5:1。',
              en: 'Body copy and control labels must maintain WCAG AA >= 4.5:1 in both themes.',
            },
          },
        ],
      },
    ],
  },
];

function inferKind(name: string): ChatAttachment['kind'] {
  const lower = name.toLowerCase();
  if (/\.(png|jpe?g|webp|gif|svg)$/.test(lower)) return 'image';
  if (/\.(csv|json|parquet|tsv)$/.test(lower)) return 'data';
  return 'doc';
}

function InlineRichText({
  text,
  onSelectCitation,
  activeCitation,
  validCitations,
}: {
  text: string;
  onSelectCitation?: (index: number) => void;
  activeCitation: number | null;
  validCitations?: Set<number>;
}) {
  const tokens = parseInlineMarkdown(text);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.type === 'bold') return <strong key={idx}>{tok.value}</strong>;
        if (tok.type === 'italic') return <em key={idx}>{tok.value}</em>;
        if (tok.type === 'code') {
          return (
            <code className="pm-md-inline-code" key={idx}>
              {tok.value}
            </code>
          );
        }
        if (tok.type === 'citation') {
          if (validCitations && !validCitations.has(tok.index)) {
            return <span key={idx}>[{tok.index}]</span>;
          }
          const isActive = activeCitation === tok.index;
          return (
            <button
              aria-pressed={isActive}
              className="pm-cite-btn"
              key={idx}
              onClick={() => onSelectCitation?.(tok.index)}
              type="button"
            >
              [{tok.index}]
            </button>
          );
        }
        return <span key={idx}>{tok.value}</span>;
      })}
    </>
  );
}

function MarkdownView({
  content,
  zh,
  activeCitation,
  onSelectCitation,
  validCitations,
}: {
  content: string;
  zh: boolean;
  activeCitation: number | null;
  onSelectCitation: (index: number) => void;
  validCitations: Set<number>;
}) {
  const blocks = parseMarkdownBlocks(content);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);

  return (
    <div className="pm-md">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          const Tag = block.level === 2 ? 'h2' : 'h3';
          return (
            <Tag className="pm-md-heading" key={idx}>
              <InlineRichText
                activeCitation={activeCitation}
                onSelectCitation={onSelectCitation}
                validCitations={validCitations}
                text={block.text}
              />
            </Tag>
          );
        }

        if (block.type === 'code') {
          return (
            <div className="pm-md-codeblock" key={idx}>
              <div className="pm-md-codeblock__bar">
                <span>{block.lang}</span>
                <button
                  className="pm-btn"
                  onClick={() => {
                    void navigator.clipboard
                      ?.writeText(block.code)
                      .then(() => setCopiedCodeIdx(idx))
                      .catch(() => setCopiedCodeIdx(null));
                  }}
                  type="button"
                >
                  {copiedCodeIdx === idx
                    ? zh
                      ? '已复制代码'
                      : 'Copied'
                    : zh
                      ? '复制代码'
                      : 'Copy code'}
                </button>
              </div>
              <pre>
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote className="pm-md-quote" key={idx}>
              <InlineRichText
                activeCitation={activeCitation}
                onSelectCitation={onSelectCitation}
                validCitations={validCitations}
                text={block.text}
              />
            </blockquote>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag className="pm-md-list" key={idx}>
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  <InlineRichText
                    activeCitation={activeCitation}
                    onSelectCitation={onSelectCitation}
                    validCitations={validCitations}
                    text={item}
                  />
                </li>
              ))}
            </ListTag>
          );
        }

        if (block.type === 'table') {
          return (
            <div className="pm-md-table-wrap" key={idx}>
              <table className="pm-md-table">
                <thead>
                  <tr>
                    {block.headers.map((h, hIdx) => (
                      <th key={hIdx}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx}>
                          <InlineRichText
                            activeCitation={activeCitation}
                            onSelectCitation={onSelectCitation}
                            text={cell}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p className="pm-md-p" key={idx}>
            <InlineRichText
              activeCitation={activeCitation}
              onSelectCitation={onSelectCitation}
              validCitations={validCitations}
              text={block.text}
            />
          </p>
        );
      })}
    </div>
  );
}

export function ChatWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [model, setModel] = useState<'GPT-5' | 'Claude 4.5' | 'Gemini 2.5'>(
    'GPT-5',
  );
  const [threads, setThreads] = useState<ChatThread[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string>('t1');
  const [draftsByThread, setDraftsByThread] = useState<Record<string, string>>(
    {},
  );
  const [attachmentsByThread, setAttachmentsByThread] = useState<
    Record<string, ChatAttachment[]>
  >({});
  const [isDragging, setIsDragging] = useState(false);
  const [streamingThreadId, setStreamingThreadId] = useState<string | null>(
    null,
  );
  const [streamingStep, setStreamingStep] = useState(0);
  const [streamPreview, setStreamPreview] = useState('');
  const [deepThink, setDeepThink] = useState(true);
  const [webRefs, setWebRefs] = useState(true);
  const [threadQuery, setThreadQuery] = useState('');
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [feedbackByMsg, setFeedbackByMsg] = useState<
    Record<string, 'up' | 'down' | null>
  >({});
  const [activeCitationByMsg, setActiveCitationByMsg] = useState<
    Record<string, number | null>
  >({});
  const [openRefsByMsg, setOpenRefsByMsg] = useState<Record<string, boolean>>({
    'm-2': true,
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const seqRef = useRef(10);

  const clearPendingTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => clearPendingTimers, []);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const currentDraft = draftsByThread[activeThread.id] ?? '';
  const currentAttachments = attachmentsByThread[activeThread.id] ?? [];
  const isStreamingHere = streamingThreadId === activeThread.id;

  const appendFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: ChatAttachment[] = Array.from(fileList).map((f) => {
      seqRef.current += 1;
      return {
        id: `att-${seqRef.current}`,
        name: f.name,
        size: f.size,
        kind: inferKind(f.name),
      };
    });
    setAttachmentsByThread((prev) => ({
      ...prev,
      [activeThread.id]: [...(prev[activeThread.id] ?? []), ...added],
    }));
  };

  const attachSampleDoc = () => {
    seqRef.current += 1;
    const sample: ChatAttachment = {
      id: `att-${seqRef.current}`,
      name: 'release-checklist.md',
      size: 6420,
      kind: 'doc',
    };
    setAttachmentsByThread((prev) => ({
      ...prev,
      [activeThread.id]: [...(prev[activeThread.id] ?? []), sample],
    }));
  };

  const removeAttachment = (attId: string) => {
    setAttachmentsByThread((prev) => ({
      ...prev,
      [activeThread.id]: (prev[activeThread.id] ?? []).filter(
        (a) => a.id !== attId,
      ),
    }));
  };

  const stopGenerating = () => {
    clearPendingTimers();
    if (streamingThreadId && streamPreview.trim()) {
      seqRef.current += 1;
      const partialMsg: ChatMessage = {
        id: `m-${seqRef.current}`,
        role: 'assistant',
        model,
        stopped: true,
        content: streamPreview,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === streamingThreadId
            ? { ...t, messages: [...t.messages, partialMsg] }
            : t,
        ),
      );
    }
    setStreamingThreadId(null);
    setStreamingStep(0);
    setStreamPreview('');
  };

  const scheduleAssistantReply = (
    targetThreadId: string,
    _promptText: string,
    attached: ChatAttachment[],
  ) => {
    clearPendingTimers();
    setStreamingThreadId(targetThreadId);
    setStreamingStep(1);
    const partialText = zh
      ? '### 建议执行步骤\n正在汇总上下文与发布门禁约束...'
      : '### Recommended Actions\nSynthesizing thread context and release gates...';
    setStreamPreview('');

    const t1 = window.setTimeout(() => {
      setStreamingStep(2);
      setStreamPreview(partialText);
    }, 380);
    const t2 = window.setTimeout(() => {
      seqRef.current += 1;
      const replyId = `m-${seqRef.current}`;
      const c1 = webRefs ? ' [1]' : '';
      const c2 = webRefs ? ' [2]' : '';
      const attNote =
        attached.length > 0
          ? zh
            ? `已结合附件 **${attached.map((a) => a.name).join('、')}** 完成分析${c1}。`
            : `Analyzed with attached **${attached.map((a) => a.name).join(', ')}**${c1}.`
          : zh
            ? `已结合当前提问与上下文完成分析并生成执行建议${c1}。`
            : `Analyzed your prompt and context to generate an execution plan${c1}.`;

      const replyContent = [
        zh ? '### 建议执行步骤' : '### Recommended Actions',
        attNote,
        '',
        zh
          ? `1. 在预发环境运行 \`npm run build && npm test\` 确认零回归${c1}。`
          : `1. Run \`npm run build && npm test\` on staging to confirm zero regressions${c1}.`,
        zh
          ? `2. 开启 10% 灰度放量并监控 P99 延迟与错误率${c2}。`
          : `2. Roll out 10% canary traffic and monitor P99 latency & error rate${c2}.`,
        '',
        '```ts',
        'export const rollout = { stage: "canary-10", p99BudgetMs: 30 };',
        '```',
      ].join('\n');

      const newReply: ChatMessage = {
        id: replyId,
        role: 'assistant',
        model,
        toolCalls: webRefs
          ? [
              {
                name: 'kb_search',
                args: 'scope="baseline,monitoring", top_k=2',
                latencyMs: 41,
                result: {
                  'zh-CN': '返回 2 条高置信度参考片段',
                  en: 'Returned 2 high-confidence reference chunks',
                },
              },
            ]
          : undefined,
        thinkingSteps: deepThink
          ? zh
            ? [
                `读取上下文与 ${attached.length} 个附件`,
                webRefs
                  ? '检索设计基线与发布规范 [1][2]'
                  : '基于当前对话上下文整理步骤',
                '整理 Markdown 结论与代码片段',
              ]
            : [
                `Read thread context & ${attached.length} attachment(s)`,
                webRefs
                  ? 'Cross-checked baseline & rollout specs [1][2]'
                  : 'Organized steps from active thread context',
                'Formatted Markdown summary and snippet',
              ]
          : undefined,
        content: replyContent,
        citations: webRefs
          ? [
              {
                index: 1,
                title: zh
                  ? '工程基线验证规范'
                  : 'Frontend Baseline Verification',
                source: 'docs/baseline.md §5',
                snippet: zh
                  ? '合并前必须通过 lint、typecheck、Vitest 与生产构建检查。'
                  : 'All PRs must pass lint, typecheck, Vitest, and production build checks.',
              },
              {
                index: 2,
                title: zh ? '边缘发布监控指标' : 'Edge Release Telemetry',
                source: 'deploy/monitoring.md §1.4',
                snippet: zh
                  ? '灰度阶段核心指标为 P99 < 30ms 与 5xx < 0.05%。'
                  : 'Canary gates enforce P99 < 30ms and 5xx < 0.05%.',
              },
            ]
          : undefined,
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? { ...t, messages: [...t.messages, newReply] }
            : t,
        ),
      );
      setOpenRefsByMsg((prev) => ({ ...prev, [replyId]: true }));
      setStreamingThreadId(null);
      setStreamingStep(0);
      setStreamPreview('');
    }, 950);

    timersRef.current = [t1, t2];
  };

  const handleSend = (overridePrompt?: string) => {
    const raw = (overridePrompt ?? currentDraft).trim();
    if (!raw && currentAttachments.length === 0) return;
    const text =
      raw ||
      (zh
        ? `请分析已上传的 ${currentAttachments.length} 个文件`
        : `Analyze the ${currentAttachments.length} attached file(s)`);

    seqRef.current += 1;
    const userMsg: ChatMessage = {
      id: `m-${seqRef.current}`,
      role: 'user',
      content: text,
      attachments:
        currentAttachments.length > 0 ? [...currentAttachments] : undefined,
    };

    const attachedSnapshot = [...currentAttachments];
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, messages: [...t.messages, userMsg] }
          : t,
      ),
    );
    setDraftsByThread((prev) => ({ ...prev, [activeThread.id]: '' }));
    setAttachmentsByThread((prev) => ({ ...prev, [activeThread.id]: [] }));
    scheduleAssistantReply(activeThread.id, text, attachedSnapshot);
  };

  const createNewThread = () => {
    stopGenerating();
    seqRef.current += 1;
    const id = `t-${seqRef.current}`;
    const fresh: ChatThread = {
      id,
      title: {
        'zh-CN': `新对话 #${threads.length + 1}`,
        en: `New Chat #${threads.length + 1}`,
      },
      updated: zh ? '刚刚' : 'Now',
      messages: [],
    };
    setThreads((prev) => [fresh, ...prev]);
    setActiveThreadId(id);
  };

  const regenerateForMessage = (assistantMsgId: string) => {
    const idx = activeThread.messages.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;
    const precedingUser = [...activeThread.messages.slice(0, idx)]
      .reverse()
      .find((m) => m.role === 'user');
    if (!precedingUser) return;
    const promptText =
      typeof precedingUser.content === 'string'
        ? precedingUser.content
        : precedingUser.content[locale];
    scheduleAssistantReply(
      activeThread.id,
      promptText,
      precedingUser.attachments ?? [],
    );
  };

  return (
    <section
      aria-label={zh ? 'AI 对话台' : 'AI Copilot'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? 'AI 对话与指令工作台' : 'AI Copilot Workspace'}
          </h1>
          <span className="pm-badge pm-badge--accent">Markdown · Refs</span>
        </div>
        <div className="pm-pill-group">
          {(['GPT-5', 'Claude 4.5', 'Gemini 2.5'] as const).map((m) => (
            <button
              aria-pressed={model === m}
              className="pm-pill"
              key={m}
              onClick={() => setModel(m)}
              type="button"
            >
              {m}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-chat-grid">
        <aside className="pm-chat-rail">
          <button
            className="pm-btn pm-btn--primary"
            onClick={createNewThread}
            type="button"
          >
            {zh ? '+ 新建对话' : '+ New chat'}
          </button>
          <input
            aria-label={zh ? '搜索对话' : 'Search threads'}
            className="pm-input"
            onChange={(e) => setThreadQuery(e.target.value)}
            placeholder={zh ? '搜索对话...' : 'Filter threads...'}
            value={threadQuery}
          />
          {threads
            .filter((t) =>
              t.title[locale]
                .toLowerCase()
                .includes(threadQuery.trim().toLowerCase()),
            )
            .map((t) => (
              <button
                aria-pressed={activeThread.id === t.id}
                className="pm-thread-btn"
                key={t.id}
                onClick={() => setActiveThreadId(t.id)}
                type="button"
              >
                <strong>{t.title[locale]}</strong>
                <span>
                  {t.messages.length} {zh ? '条消息' : 'msgs'} · {t.updated}
                </span>
              </button>
            ))}
        </aside>

        <div className="pm-chat-main">
          <div className="pm-chat-stream">
            {activeThread.messages.length === 0 && !isStreamingHere && (
              <div className="pm-chat-empty">
                <strong>
                  {zh
                    ? '上传文件或输入指令开始对话'
                    : 'Attach files or enter a prompt to start'}
                </strong>
              </div>
            )}

            {activeThread.messages.map((msg) => {
              const activeCite = activeCitationByMsg[msg.id] ?? null;
              const refsOpen = Boolean(openRefsByMsg[msg.id]);
              const fb = feedbackByMsg[msg.id] ?? null;

              return (
                <article
                  className={`pm-msg ${msg.role === 'user' ? 'pm-msg--user' : ''}`}
                  key={msg.id}
                >
                  <div className="pm-msg__meta">
                    <span>
                      {msg.role === 'user'
                        ? zh
                          ? '你'
                          : 'You'
                        : (msg.model ?? model)}
                    </span>
                    {msg.role === 'user' && (
                      <button
                        className="pm-btn"
                        onClick={() => {
                          setEditingMsgId(msg.id);
                          setEditingText(resolveText(msg.content, locale));
                        }}
                        type="button"
                      >
                        {zh ? '编辑' : 'Edit'}
                      </button>
                    )}
                    {msg.role === 'assistant' && (
                      <div className="pm-pill-group">
                        <button
                          className="pm-btn"
                          onClick={() => {
                            void navigator.clipboard
                              ?.writeText(resolveText(msg.content, locale))
                              .then(() => setCopiedMsgId(msg.id))
                              .catch(() => setCopiedMsgId(null));
                          }}
                          type="button"
                        >
                          {copiedMsgId === msg.id
                            ? zh
                              ? '已复制'
                              : 'Copied'
                            : zh
                              ? '复制'
                              : 'Copy'}
                        </button>
                        <button
                          className="pm-btn"
                          onClick={() => regenerateForMessage(msg.id)}
                          type="button"
                        >
                          {zh ? '重试' : 'Retry'}
                        </button>
                        <button
                          aria-label={zh ? '赞同回答' : 'Helpful response'}
                          aria-pressed={fb === 'up'}
                          className="pm-btn"
                          onClick={() =>
                            setFeedbackByMsg((p) => ({
                              ...p,
                              [msg.id]: p[msg.id] === 'up' ? null : 'up',
                            }))
                          }
                          type="button"
                        >
                          {fb === 'up' ? '▲ 1' : '▲'}
                        </button>
                        <button
                          aria-label={zh ? '不满意回答' : 'Unhelpful response'}
                          aria-pressed={fb === 'down'}
                          className="pm-btn"
                          onClick={() =>
                            setFeedbackByMsg((p) => ({
                              ...p,
                              [msg.id]: p[msg.id] === 'down' ? null : 'down',
                            }))
                          }
                          type="button"
                        >
                          ▼
                        </button>
                      </div>
                    )}
                  </div>

                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="pm-att-list">
                      {msg.attachments.map((att) => (
                        <span className="pm-att-chip" key={att.id}>
                          <span>{att.name}</span>
                          <span className="pm-att-chip__size">
                            {formatFileSize(att.size)}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="pm-tool-list">
                      {msg.toolCalls.map((tc, tIdx) => (
                        <details className="pm-tool-card" key={tIdx}>
                          <summary>
                            <code>{tc.name}</code>
                            <span className="pm-badge pm-badge--ok tabular-nums">
                              {tc.latencyMs}ms
                            </span>
                          </summary>
                          <div className="pm-tool-card__body">
                            <code>{tc.args}</code>
                            <span>{resolveText(tc.result, locale)}</span>
                          </div>
                        </details>
                      ))}
                    </div>
                  )}

                  {msg.stopped && (
                    <span className="pm-badge pm-badge--warn">
                      {zh
                        ? '已中止生成（保留部分内容）'
                        : 'Generation stopped (partial)'}
                    </span>
                  )}

                  {msg.thinkingSteps && msg.thinkingSteps.length > 0 && (
                    <details className="pm-thinking">
                      <summary>
                        {zh
                          ? `已完成思考（${msg.thinkingSteps.length} 步）`
                          : `Reasoned for ${msg.thinkingSteps.length} steps`}
                      </summary>
                      <ol>
                        {msg.thinkingSteps.map((step, sIdx) => (
                          <li key={sIdx}>{resolveText(step, locale)}</li>
                        ))}
                      </ol>
                    </details>
                  )}

                  {msg.role === 'assistant' ? (
                    <MarkdownView
                      activeCitation={activeCite}
                      content={
                        typeof msg.content === 'string'
                          ? msg.content
                          : msg.content[locale]
                      }
                      validCitations={
                        new Set((msg.citations ?? []).map((c) => c.index))
                      }
                      onSelectCitation={(index) => {
                        setActiveCitationByMsg((p) => ({
                          ...p,
                          [msg.id]: index,
                        }));
                        setOpenRefsByMsg((p) => ({ ...p, [msg.id]: true }));
                      }}
                      zh={zh}
                    />
                  ) : editingMsgId === msg.id ? (
                    <div className="pm-composer__row">
                      <textarea
                        aria-label={zh ? '编辑消息' : 'Edit message'}
                        className="pm-input pm-textarea"
                        onChange={(e) => setEditingText(e.target.value)}
                        rows={3}
                        value={editingText}
                      />
                      <button
                        className="pm-btn"
                        onClick={() => {
                          const next = editingText.trim();
                          if (!next) return;
                          setThreads((prev) =>
                            prev.map((t) =>
                              t.id === activeThread.id
                                ? {
                                    ...t,
                                    messages: t.messages.map((m) =>
                                      m.id === msg.id
                                        ? { ...m, content: next }
                                        : m,
                                    ),
                                  }
                                : t,
                            ),
                          );
                          setEditingMsgId(null);
                          scheduleAssistantReply(
                            activeThread.id,
                            next,
                            msg.attachments ?? [],
                          );
                        }}
                        type="button"
                      >
                        {zh ? '保存重发' : 'Save & Run'}
                      </button>
                    </div>
                  ) : (
                    <div style={{ whiteSpace: 'pre-line' }}>
                      {resolveText(msg.content, locale)}
                    </div>
                  )}

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pm-refs">
                      <button
                        aria-expanded={refsOpen}
                        className="pm-refs__toggle"
                        onClick={() =>
                          setOpenRefsByMsg((p) => ({
                            ...p,
                            [msg.id]: !refsOpen,
                          }))
                        }
                        type="button"
                      >
                        <span>
                          {zh
                            ? `参考来源 (${msg.citations.length})`
                            : `References (${msg.citations.length})`}
                        </span>
                        <span>{refsOpen ? '−' : '+'}</span>
                      </button>

                      {refsOpen && (
                        <div className="pm-refs__grid">
                          {msg.citations.map((cite) => (
                            <div
                              className="pm-ref-card"
                              data-active={activeCite === cite.index}
                              key={cite.index}
                            >
                              <div className="pm-ref-card__head">
                                <span className="pm-badge pm-badge--accent">
                                  [{cite.index}]
                                </span>
                                <strong>
                                  {resolveText(cite.title, locale)}
                                </strong>
                              </div>
                              <span className="pm-ref-card__src">
                                {cite.source}
                              </span>
                              <p>{resolveText(cite.snippet, locale)}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            {isStreamingHere && (
              <div className="pm-msg pm-msg--loading" role="status">
                <div className="pm-msg__meta">
                  <span>{model}</span>
                  <button
                    className="pm-btn"
                    onClick={stopGenerating}
                    type="button"
                  >
                    {zh ? '停止生成' : 'Stop'}
                  </button>
                </div>
                <div className="pm-loading-row">
                  <span aria-hidden="true" className="pm-pulse-dot" />
                  <span>
                    {streamingStep <= 1
                      ? zh
                        ? '正在解析附件与检索参考文档...'
                        : 'Analyzing attachments & retrieving sources...'
                      : zh
                        ? '正在流式生成 Markdown 与引用...'
                        : 'Streaming Markdown response & citations...'}
                  </span>
                </div>
                {streamPreview ? (
                  <p className="pm-stream-preview">
                    {streamPreview}
                    <span aria-hidden="true" className="pm-cursor" />
                  </p>
                ) : (
                  <div aria-hidden="true" className="pm-skeleton-lines">
                    <span />
                    <span />
                  </div>
                )}
              </div>
            )}
          </div>

          <form
            className="pm-composer"
            data-dragging={isDragging}
            onDragLeave={() => setIsDragging(false)}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              appendFiles(e.dataTransfer.files);
            }}
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            {currentAttachments.length > 0 && (
              <div className="pm-att-list">
                {currentAttachments.map((att) => (
                  <span className="pm-att-chip" key={att.id}>
                    <span>{att.name}</span>
                    <span className="pm-att-chip__size">
                      {formatFileSize(att.size)}
                    </span>
                    <button
                      aria-label={`${zh ? '移除' : 'Remove'} ${att.name}`}
                      className="pm-att-chip__rm"
                      onClick={() => removeAttachment(att.id)}
                      type="button"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="pm-pill-group">
              <input
                aria-label={zh ? '选择上传文件' : 'Choose files to attach'}
                hidden
                multiple
                onChange={(e) => {
                  appendFiles(e.target.files);
                  e.target.value = '';
                }}
                ref={fileInputRef}
                type="file"
              />
              <button
                className="pm-btn"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                {zh ? '+ 上传文件' : '+ Attach file'}
              </button>
              <button
                className="pm-pill"
                onClick={attachSampleDoc}
                type="button"
              >
                {zh ? '+ 示例附件 (.md)' : '+ Sample (.md)'}
              </button>
              <button
                aria-pressed={deepThink}
                className="pm-pill"
                onClick={() => setDeepThink((v) => !v)}
                type="button"
              >
                {zh ? '深度思考' : 'Deep Think'}
              </button>
              <button
                aria-pressed={webRefs}
                className="pm-pill"
                onClick={() => setWebRefs((v) => !v)}
                type="button"
              >
                {zh ? '引用检索' : 'Citations'}
              </button>
              {[
                zh ? '输出发布检查表' : 'Draft release table',
                zh ? '生成回滚命令' : 'Generate rollback cmd',
              ].map((chip) => (
                <button
                  className="pm-pill"
                  key={chip}
                  onClick={() => handleSend(chip)}
                  type="button"
                >
                  + {chip}
                </button>
              ))}
            </div>

            {currentDraft.startsWith('/') && (
              <div className="pm-slash-menu" role="listbox">
                {[
                  {
                    cmd: '/table',
                    prompt: zh
                      ? '输出阶段发布对照表'
                      : 'Output rollout comparison table',
                  },
                  {
                    cmd: '/code',
                    prompt: zh
                      ? '生成回滚 CLI 命令脚本'
                      : 'Generate rollback CLI script',
                  },
                  {
                    cmd: '/audit',
                    prompt: zh
                      ? '审查明暗主题对比度与无障碍'
                      : 'Audit theme contrast & a11y',
                  },
                ].map((s) => (
                  <button
                    className="pm-pill"
                    key={s.cmd}
                    onClick={() =>
                      setDraftsByThread((prev) => ({
                        ...prev,
                        [activeThread.id]: s.prompt,
                      }))
                    }
                    type="button"
                  >
                    {s.cmd} · {s.prompt}
                  </button>
                ))}
              </div>
            )}
            <div className="pm-composer__row">
              <textarea
                aria-label={zh ? '输入指令' : 'Prompt input'}
                className="pm-input pm-textarea"
                onChange={(e) =>
                  setDraftsByThread((prev) => ({
                    ...prev,
                    [activeThread.id]: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  zh
                    ? '输入指令（Enter 发送，Shift+Enter 换行，输入 / 唤出快捷指令）...'
                    : 'Enter to send, Shift+Enter for newline, / for slash commands...'
                }
                rows={2}
                value={currentDraft}
              />
              {isStreamingHere ? (
                <button
                  className="pm-btn"
                  onClick={stopGenerating}
                  type="button"
                >
                  {zh ? '停止' : 'Stop'}
                </button>
              ) : (
                <button className="pm-btn pm-btn--primary" type="submit">
                  {zh ? '发送' : 'Send'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
