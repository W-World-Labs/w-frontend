import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { usePreferences } from '../lib/usePreferences';

export const Route = createFileRoute('/modules')({
  component: ProductModulesPage,
});

type ModuleId = 'copilot' | 'inbox' | 'kanban' | 'billing' | 'media' | 'auth';
type KanbanCol = 'todo' | 'doing' | 'done';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface MailItem {
  id: string;
  sender: string;
  subject: { 'zh-CN': string; en: string };
  time: string;
  unread: boolean;
  starred: boolean;
  body: { 'zh-CN': string; en: string };
}

interface KanbanCard {
  id: string;
  title: { 'zh-CN': string; en: string };
  priority: 'P0' | 'P1' | 'P2';
  col: KanbanCol;
}

const moduleTabs: {
  id: ModuleId;
  idx: string;
  label: { 'zh-CN': string; en: string };
}[] = [
  {
    id: 'copilot',
    idx: '01',
    label: { 'zh-CN': 'AI 对话台', en: 'AI Copilot' },
  },
  {
    id: 'inbox',
    idx: '02',
    label: { 'zh-CN': '三栏收件箱', en: 'Split Inbox' },
  },
  {
    id: 'kanban',
    idx: '03',
    label: { 'zh-CN': '迭代看板', en: 'Sprint Kanban' },
  },
  {
    id: 'billing',
    idx: '04',
    label: { 'zh-CN': '套餐与用量', en: 'Billing & Usage' },
  },
  {
    id: 'media',
    idx: '05',
    label: { 'zh-CN': '媒体处理台', en: 'Media Studio' },
  },
  { id: 'auth', idx: '06', label: { 'zh-CN': '登录与 ⌘K', en: 'Auth & ⌘K' } },
];

const initialMails: MailItem[] = [
  {
    id: 'm1',
    sender: 'ops@w-world.dev',
    subject: {
      'zh-CN': '边缘路由 v2.14 灰度完成 100%',
      en: 'Edge Router v2.14 promoted to 100%',
    },
    time: '09:42',
    unread: true,
    starred: true,
    body: {
      'zh-CN':
        'AP-East 与 EU-West 节点已完成全量切流，P99 延迟稳定在 21ms，错误率 0.00%。',
      en: 'AP-East and EU-West clusters completed rollout. P99 latency holds at 21ms with 0.00% errors.',
    },
  },
  {
    id: 'm2',
    sender: 'billing@cloudflare.com',
    subject: {
      'zh-CN': '12 月账单与 Pages 构建配额确认',
      en: 'December invoice & Pages build quota',
    },
    time: '08:15',
    unread: true,
    starred: false,
    body: {
      'zh-CN': '本月累计构建 142 次，当前套餐剩余额度充足，无超额计费项。',
      en: '142 builds recorded this cycle. Current plan allowance has headroom with no overages.',
    },
  },
  {
    id: 'm3',
    sender: 'security@w-id.dev',
    subject: {
      'zh-CN': '新设备 Passkey 绑定通知',
      en: 'New Passkey registered on workspace',
    },
    time: '昨天',
    unread: false,
    starred: false,
    body: {
      'zh-CN': '已为 MacBook Pro (Tokyo) 签发硬件通行密钥并启用无密码 SSO。',
      en: 'Hardware passkey issued for MacBook Pro (Tokyo) with passwordless SSO enabled.',
    },
  },
];

const initialCards: KanbanCard[] = [
  {
    id: 'W-104',
    title: {
      'zh-CN': 'Web Worker 抠图通道降噪',
      en: 'Worker alpha matting denoise',
    },
    priority: 'P0',
    col: 'todo',
  },
  {
    id: 'W-109',
    title: {
      'zh-CN': 'W-Mail 邮件正文沙箱渲染',
      en: 'W-Mail sandboxed MIME renderer',
    },
    priority: 'P1',
    col: 'doing',
  },
  {
    id: 'W-112',
    title: {
      'zh-CN': '音频 3D 频谱帧率锁定 60fps',
      en: 'Lock 3D audio spectrum to 60fps',
    },
    priority: 'P1',
    col: 'doing',
  },
  {
    id: 'W-098',
    title: {
      'zh-CN': 'Cloudflare Pages 自动部署接入',
      en: 'Cloudflare Pages CI deployment',
    },
    priority: 'P2',
    col: 'done',
  },
];

const spectrumBase = [28, 44, 62, 75, 58, 88, 94, 72, 66, 51, 39, 26];

export function ProductModulesPage() {
  const { locale } = usePreferences();
  const zh = locale === 'zh-CN';

  const [activeMod, setActiveMod] = useState<ModuleId>('copilot');

  // 01 AI Copilot state
  const [model, setModel] = useState<'GPT-5' | 'Claude 4.5' | 'Gemini 2.5'>(
    'GPT-5',
  );
  const [threadId, setThreadId] = useState<'t1' | 't2'>('t1');
  const [chatDrafts, setChatDrafts] = useState<Record<'t1' | 't2', string>>({
    t1: '',
    t2: '',
  });
  const chatInput = chatDrafts[threadId];
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messagesByThread, setMessagesByThread] = useState<
    Record<'t1' | 't2', ChatMsg[]>
  >({
    t1: [
      {
        id: 'c1',
        role: 'user',
        text: zh
          ? '帮我生成边缘网关的零停机灰度发布检查项'
          : 'Draft a zero-downtime canary checklist for edge-gateway',
      },
      {
        id: 'c2',
        role: 'assistant',
        text: zh
          ? '1. 5% 流量切入新版本并观察 P99 < 30ms；2. 核对错误率 < 0.05%；3. 15 分钟后扩量至 50% 并保留一键回滚指针。'
          : '1. Route 5% traffic and verify P99 < 30ms; 2. Confirm error rate < 0.05%; 3. Expand to 50% after 15m with instant rollback pointer.',
      },
    ],
    t2: [
      {
        id: 'c3',
        role: 'user',
        text: zh
          ? '对比 PNG 与 WebP 透明通道体积'
          : 'Compare PNG vs WebP alpha payload sizes',
      },
      {
        id: 'c4',
        role: 'assistant',
        text: zh
          ? '同分辨率透明图像下，无损 WebP 平均减少 26% 体积，有损 WebP (Q90) 可减少 62%。'
          : 'At equal resolution with alpha, lossless WebP averages 26% smaller; lossy WebP (Q90) saves ~62%.',
      },
    ],
  });

  // 02 Inbox state
  const [mails, setMails] = useState<MailItem[]>(initialMails);
  const [mailFilter, setMailFilter] = useState<'all' | 'unread' | 'starred'>(
    'all',
  );
  const [selectedMailId, setSelectedMailId] = useState('m1');
  const [openedInCurrentFilterId, setOpenedInCurrentFilterId] = useState<
    string | null
  >(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replySent, setReplySent] = useState(false);

  const visibleMails = useMemo(
    () =>
      mails.filter((m) =>
        mailFilter === 'all'
          ? true
          : mailFilter === 'unread'
            ? m.unread
            : m.starred,
      ),
    [mails, mailFilter],
  );
  const activeMail =
    visibleMails.find((m) => m.id === selectedMailId) ??
    (openedInCurrentFilterId === selectedMailId
      ? mails.find((m) => m.id === selectedMailId)
      : undefined) ??
    visibleMails[0] ??
    null;

  // 03 Kanban state
  const [cards, setCards] = useState<KanbanCard[]>(initialCards);
  const [newCardTitle, setNewCardTitle] = useState('');

  // 04 Billing state
  const [annual, setAnnual] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<'starter' | 'pro' | 'scale'>(
    'pro',
  );

  // 05 Media Workbench state
  const [threshold, setThreshold] = useState(42);
  const [feather, setFeather] = useState(12);
  const [gain, setGain] = useState(85);
  const [exportFmt, setExportFmt] = useState<'PNG' | 'WebP' | 'WAV'>('PNG');
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // 06 Auth & Command Palette state
  const [authMethod, setAuthMethod] = useState<'passkey' | 'email'>('passkey');
  const [authEmail, setAuthEmail] = useState('team@w-world.dev');
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [cmdQuery, setCmdQuery] = useState('');
  const [lastCmd, setLastCmd] = useState<string | null>(null);

  const commands = useMemo(
    () => [
      {
        id: 'deploy',
        label: zh ? '触发生产环境部署' : 'Trigger production deploy',
        kbd: 'D',
      },
      {
        id: 'token',
        label: zh ? '签发新的 API 令牌' : 'Issue new API token',
        kbd: 'K',
      },
      {
        id: 'audit',
        label: zh ? '导出 30 天审计日志' : 'Export 30-day audit log',
        kbd: 'E',
      },
      {
        id: 'cache',
        label: zh ? '清空全球边缘缓存' : 'Purge global edge cache',
        kbd: 'P',
      },
    ],
    [zh],
  );

  const filteredCommands = commands.filter((c) =>
    c.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()),
  );

  const sendChat = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    setMessagesByThread((prev) => {
      const seq = prev[threadId].length + 1;
      return {
        ...prev,
        [threadId]: [
          ...prev[threadId],
          { id: `u-${seq}`, role: 'user', text: trimmed },
          {
            id: `a-${seq + 1}`,
            role: 'assistant',
            text: zh
              ? `[${model}] 已收到「${trimmed}」，建议直接执行验证并写入监控指标。`
              : `[${model}] Processed "${trimmed}". Ready to apply and attach telemetry checks.`,
          },
        ],
      };
    });
    setChatDrafts((prev) => ({ ...prev, [threadId]: '' }));
  };

  const moveCard = (id: string, dir: -1 | 1) => {
    const order: KanbanCol[] = ['todo', 'doing', 'done'];
    setCards((curr) =>
      curr.map((c) => {
        if (c.id !== id) return c;
        const nextIdx = Math.min(
          order.length - 1,
          Math.max(0, order.indexOf(c.col) + dir),
        );
        return { ...c, col: order[nextIdx] };
      }),
    );
  };

  const addKanbanCard = () => {
    const trimmed = newCardTitle.trim();
    if (!trimmed) return;
    setCards((curr) => [
      {
        id: `W-${113 + curr.length}`,
        title: { 'zh-CN': trimmed, en: trimmed },
        priority: 'P1',
        col: 'todo',
      },
      ...curr,
    ]);
    setNewCardTitle('');
  };

  return (
    <main className="pm-shell">
      <div className="pm-container">
        <nav
          aria-label={zh ? '产品模块切换' : 'Product modules'}
          className="pm-switcher"
        >
          {moduleTabs.map((tab) => (
            <button
              aria-pressed={activeMod === tab.id}
              className="pm-tab"
              key={tab.id}
              onClick={() => setActiveMod(tab.id)}
              type="button"
            >
              <span className="pm-tab__index">{tab.idx}</span>
              <span>{tab.label[locale]}</span>
            </button>
          ))}
        </nav>

        {/* 01 AI COPILOT */}
        {activeMod === 'copilot' && (
          <section
            aria-label={zh ? 'AI 对话台' : 'AI Copilot'}
            className="pm-surface"
          >
            <header className="pm-bar">
              <h1 className="pm-bar__title">
                {zh ? 'AI 对话与指令工作台' : 'AI Copilot Workspace'}
              </h1>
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
                  aria-pressed={threadId === 't1'}
                  className="pm-thread-btn"
                  onClick={() => setThreadId('t1')}
                  type="button"
                >
                  <strong>{zh ? '灰度发布检查' : 'Canary Rollout'}</strong>
                  <span>2 {zh ? '条消息' : 'messages'}</span>
                </button>
                <button
                  aria-pressed={threadId === 't2'}
                  className="pm-thread-btn"
                  onClick={() => setThreadId('t2')}
                  type="button"
                >
                  <strong>{zh ? '图像压缩对比' : 'Alpha Payload'}</strong>
                  <span>2 {zh ? '条消息' : 'messages'}</span>
                </button>
              </aside>

              <div className="pm-chat-main">
                <div className="pm-chat-stream">
                  {messagesByThread[threadId].map((msg) => (
                    <div
                      className={`pm-msg ${msg.role === 'user' ? 'pm-msg--user' : ''}`}
                      key={msg.id}
                    >
                      <div className="pm-msg__meta">
                        <span>
                          {msg.role === 'user' ? (zh ? '你' : 'You') : model}
                        </span>
                        {msg.role === 'assistant' && (
                          <button
                            className="pm-btn"
                            onClick={() => {
                              void navigator.clipboard
                                ?.writeText(msg.text)
                                .then(() => setCopiedId(msg.id))
                                .catch(() => setCopiedId(null));
                            }}
                            type="button"
                          >
                            {copiedId === msg.id
                              ? zh
                                ? '已复制'
                                : 'Copied'
                              : zh
                                ? '复制'
                                : 'Copy'}
                          </button>
                        )}
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  ))}
                </div>

                <form
                  className="pm-composer"
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChat(chatInput);
                  }}
                >
                  <div className="pm-pill-group">
                    {[
                      zh ? '生成回滚脚本' : 'Generate rollback script',
                      zh ? '输出 SLA 摘要' : 'Summarize SLA metrics',
                    ].map((chip) => (
                      <button
                        className="pm-pill"
                        key={chip}
                        onClick={() => sendChat(chip)}
                        type="button"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                  <div className="pm-composer__row">
                    <input
                      aria-label={zh ? '输入指令' : 'Prompt input'}
                      className="pm-input"
                      onChange={(e) =>
                        setChatDrafts((prev) => ({
                          ...prev,
                          [threadId]: e.target.value,
                        }))
                      }
                      placeholder={
                        zh
                          ? '输入指令并回车发送...'
                          : 'Type a prompt and press Enter...'
                      }
                      value={chatInput}
                    />
                    <button className="pm-btn pm-btn--primary" type="submit">
                      {zh ? '发送' : 'Send'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* 02 SPLIT INBOX */}
        {activeMod === 'inbox' && (
          <section
            aria-label={zh ? '三栏收件箱' : 'Split Inbox'}
            className="pm-surface"
          >
            <header className="pm-bar">
              <h1 className="pm-bar__title">
                W-Mail // {zh ? '收件箱' : 'Inbox'}
              </h1>
              <div className="pm-pill-group">
                {(
                  [
                    { id: 'all', label: zh ? '全部' : 'All' },
                    { id: 'unread', label: zh ? '未读' : 'Unread' },
                    { id: 'starred', label: zh ? '星标' : 'Starred' },
                  ] as const
                ).map((f) => (
                  <button
                    aria-pressed={mailFilter === f.id}
                    className="pm-pill"
                    key={f.id}
                    onClick={() => {
                      setMailFilter(f.id);
                      setOpenedInCurrentFilterId(null);
                    }}
                    type="button"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </header>

            <div className="pm-inbox-grid">
              <div className="pm-mail-list">
                {visibleMails.map((m) => (
                  <button
                    aria-pressed={activeMail?.id === m.id}
                    className="pm-mail-item"
                    key={m.id}
                    onClick={() => {
                      setSelectedMailId(m.id);
                      setOpenedInCurrentFilterId(m.id);
                      setReplySent(false);
                      setMails((curr) =>
                        curr.map((item) =>
                          item.id === m.id ? { ...item, unread: false } : item,
                        ),
                      );
                    }}
                    type="button"
                  >
                    <div className="pm-mail-item__top">
                      <span>{m.sender}</span>
                      <span>{m.time}</span>
                    </div>
                    <strong>{m.subject[locale]}</strong>
                    <div className="pm-pill-group">
                      {m.unread && (
                        <span className="pm-badge pm-badge--accent">
                          {zh ? '未读' : 'Unread'}
                        </span>
                      )}
                      {m.starred && (
                        <span className="pm-badge pm-badge--warn">
                          {zh ? '星标' : 'Starred'}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div className="pm-mail-reader">
                {activeMail ? (
                  <>
                    <div>
                      <div className="pm-mail-item__top">
                        <strong>{activeMail.sender}</strong>
                        <div className="pm-pill-group">
                          <button
                            aria-pressed={activeMail.starred}
                            className="pm-btn"
                            onClick={() =>
                              setMails((curr) =>
                                curr.map((item) =>
                                  item.id === activeMail.id
                                    ? { ...item, starred: !item.starred }
                                    : item,
                                ),
                              )
                            }
                            type="button"
                          >
                            {activeMail.starred
                              ? zh
                                ? '取消星标'
                                : 'Unstar'
                              : zh
                                ? '标星'
                                : 'Star'}
                          </button>
                          <button
                            className="pm-btn"
                            onClick={() =>
                              setMails((curr) =>
                                curr.filter(
                                  (item) => item.id !== activeMail.id,
                                ),
                              )
                            }
                            type="button"
                          >
                            {zh ? '归档' : 'Archive'}
                          </button>
                        </div>
                      </div>
                      <h2 style={{ margin: '0.75rem 0' }}>
                        {activeMail.subject[locale]}
                      </h2>
                      <p className="pm-mail-body">{activeMail.body[locale]}</p>
                    </div>

                    <form
                      className="pm-composer__row"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const draft = replyDrafts[activeMail.id] ?? '';
                        if (!draft.trim()) return;
                        setReplySent(true);
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [activeMail.id]: '',
                        }));
                      }}
                    >
                      <input
                        aria-label={zh ? '快速回复' : 'Quick reply'}
                        className="pm-input"
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [activeMail.id]: e.target.value,
                          }))
                        }
                        placeholder={zh ? '快速回复...' : 'Quick reply...'}
                        value={replyDrafts[activeMail.id] ?? ''}
                      />
                      <button className="pm-btn pm-btn--primary" type="submit">
                        {replySent
                          ? zh
                            ? '已发送'
                            : 'Sent'
                          : zh
                            ? '回复'
                            : 'Reply'}
                      </button>
                    </form>
                  </>
                ) : (
                  <p className="pm-mail-body">
                    {zh ? '当前筛选下无邮件' : 'No messages in view'}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 03 SPRINT KANBAN */}
        {activeMod === 'kanban' && (
          <section
            aria-label={zh ? '迭代看板' : 'Sprint Kanban'}
            className="pm-surface"
          >
            <header className="pm-bar">
              <h1 className="pm-bar__title">Sprint 24</h1>
              <form
                className="pm-composer__row"
                onSubmit={(e) => {
                  e.preventDefault();
                  addKanbanCard();
                }}
              >
                <input
                  aria-label={zh ? '新建任务标题' : 'New task title'}
                  className="pm-input"
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  placeholder={zh ? '+ 新建任务...' : '+ Add task...'}
                  value={newCardTitle}
                />
                <button className="pm-btn pm-btn--primary" type="submit">
                  {zh ? '添加' : 'Add'}
                </button>
              </form>
            </header>

            <div className="pm-kanban">
              {(
                [
                  { id: 'todo', label: zh ? '待办' : 'Backlog' },
                  { id: 'doing', label: zh ? '进行中' : 'In Progress' },
                  { id: 'done', label: zh ? '已完成' : 'Done' },
                ] as const
              ).map((col) => {
                const colCards = cards.filter((c) => c.col === col.id);
                return (
                  <div className="pm-col" key={col.id}>
                    <div className="pm-col__head">
                      <span>{col.label}</span>
                      <span className="pm-badge tabular-nums">
                        {colCards.length}
                      </span>
                    </div>
                    {colCards.map((card) => (
                      <article className="pm-card" key={card.id}>
                        <div className="pm-card__actions">
                          <span className="pm-badge">{card.id}</span>
                          <span
                            className={`pm-badge ${
                              card.priority === 'P0'
                                ? 'pm-badge--warn'
                                : card.priority === 'P2'
                                  ? 'pm-badge--ok'
                                  : 'pm-badge--accent'
                            }`}
                          >
                            {card.priority}
                          </span>
                        </div>
                        <strong>{card.title[locale]}</strong>
                        <div className="pm-card__actions">
                          <button
                            className="pm-btn"
                            disabled={col.id === 'todo'}
                            onClick={() => moveCard(card.id, -1)}
                            type="button"
                          >
                            {zh ? '← 左移' : '← Prev'}
                          </button>
                          <button
                            className="pm-btn"
                            disabled={col.id === 'done'}
                            onClick={() => moveCard(card.id, 1)}
                            type="button"
                          >
                            {zh ? '右移 →' : 'Next →'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 04 BILLING & PLANS */}
        {activeMod === 'billing' && (
          <section
            aria-label={zh ? '套餐与用量' : 'Billing & Usage'}
            className="pm-surface"
          >
            <header className="pm-bar">
              <h1 className="pm-bar__title">
                {zh ? '订阅方案与配额' : 'Subscription & Quotas'}
              </h1>
              <div className="pm-pill-group">
                <button
                  aria-pressed={!annual}
                  className="pm-pill"
                  onClick={() => setAnnual(false)}
                  type="button"
                >
                  {zh ? '按月' : 'Monthly'}
                </button>
                <button
                  aria-pressed={annual}
                  className="pm-pill"
                  onClick={() => setAnnual(true)}
                  type="button"
                >
                  {zh ? '按年 (-20%)' : 'Annual (-20%)'}
                </button>
              </div>
            </header>

            <div className="pm-billing-body">
              <div className="pm-plans">
                {(
                  [
                    {
                      id: 'starter',
                      name: 'Starter',
                      price: annual ? '$0' : '$0',
                      perks: zh
                        ? ['3 名成员', '50k API 请求/月', '社区支持']
                        : ['3 seats', '50k API req/mo', 'Community support'],
                    },
                    {
                      id: 'pro',
                      name: 'Pro',
                      price: annual ? '$39' : '$49',
                      perks: zh
                        ? ['25 名成员', '2M API 请求/月', 'SSO & 审计日志']
                        : ['25 seats', '2M API req/mo', 'SSO & Audit log'],
                    },
                    {
                      id: 'scale',
                      name: 'Scale',
                      price: annual ? '$159' : '$199',
                      perks: zh
                        ? ['无限成员', '无限边缘节点', '99.99% SLA']
                        : ['Unlimited seats', 'Global edge PoPs', '99.99% SLA'],
                    },
                  ] as const
                ).map((plan) => {
                  const active = currentPlan === plan.id;
                  return (
                    <article
                      className="pm-plan"
                      data-current={active}
                      key={plan.id}
                    >
                      <div>
                        <div className="pm-card__actions">
                          <strong>{plan.name}</strong>
                          {active && (
                            <span className="pm-badge pm-badge--accent">
                              {zh ? '当前方案' : 'Current'}
                            </span>
                          )}
                        </div>
                        <p className="pm-plan__price tabular-nums">
                          {plan.price}
                          <span
                            style={{ fontSize: '0.875rem', fontWeight: 400 }}
                          >
                            /{zh ? '月' : 'mo'}
                          </span>
                        </p>
                      </div>
                      <ul className="pm-plan__list">
                        {plan.perks.map((p) => (
                          <li key={p}>• {p}</li>
                        ))}
                      </ul>
                      <button
                        aria-pressed={active}
                        className={`pm-btn ${active ? '' : 'pm-btn--primary'}`}
                        onClick={() => setCurrentPlan(plan.id)}
                        type="button"
                      >
                        {active
                          ? zh
                            ? '使用中'
                            : 'Active'
                          : zh
                            ? '切换方案'
                            : 'Select Plan'}
                      </button>
                    </article>
                  );
                })}
              </div>

              <div className="pm-usage-grid">
                {(currentPlan === 'starter'
                  ? [
                      {
                        label: zh ? 'API 调用量' : 'API Calls',
                        val: '32k / 50k',
                        pct: 64,
                      },
                      {
                        label: zh ? '团队席位' : 'Active Seats',
                        val: '2 / 3',
                        pct: 67,
                      },
                      {
                        label: zh ? '构建分钟' : 'Build Minutes',
                        val: '95 / 200',
                        pct: 48,
                      },
                    ]
                  : currentPlan === 'scale'
                    ? [
                        {
                          label: zh ? 'API 调用量' : 'API Calls',
                          val: zh ? '1.42M · 不限量' : '1.42M · Unlimited',
                          pct: null as number | null,
                        },
                        {
                          label: zh ? '团队席位' : 'Active Seats',
                          val: zh ? '18 · 不限量' : '18 · Unlimited',
                          pct: null as number | null,
                        },
                        {
                          label: zh ? '构建分钟' : 'Build Minutes',
                          val: '310 / 5000',
                          pct: 6,
                        },
                      ]
                    : [
                        {
                          label: zh ? 'API 调用量' : 'API Calls',
                          val: '1.42M / 2M',
                          pct: 71,
                        },
                        {
                          label: zh ? '团队席位' : 'Active Seats',
                          val: '18 / 25',
                          pct: 72,
                        },
                        {
                          label: zh ? '构建分钟' : 'Build Minutes',
                          val: '310 / 1000',
                          pct: 31,
                        },
                      ]
                ).map((u) => (
                  <div className="pm-meter-box" key={u.label}>
                    <div className="pm-card__actions">
                      <span>{u.label}</span>
                      <strong className="tabular-nums">{u.val}</strong>
                    </div>
                    {u.pct === null ? (
                      <span className="pm-badge pm-badge--ok">
                        {zh ? '无上限配额' : 'Unlimited quota'}
                      </span>
                    ) : (
                      <div className="pm-meter-track">
                        <div
                          className="pm-meter-fill"
                          style={{ width: `${u.pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 05 MEDIA WORKBENCH */}
        {activeMod === 'media' && (
          <section
            aria-label={zh ? '媒体处理台' : 'Media Studio'}
            className="pm-surface"
          >
            <header className="pm-bar">
              <h1 className="pm-bar__title">
                {zh ? '图像透明与频谱处理台' : 'Alpha & Spectrum Workbench'}
              </h1>
              <div className="pm-pill-group">
                {(['PNG', 'WebP', 'WAV'] as const).map((fmt) => (
                  <button
                    aria-pressed={exportFmt === fmt}
                    className="pm-pill"
                    key={fmt}
                    onClick={() => setExportFmt(fmt)}
                    type="button"
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </header>

            <div className="pm-media-grid">
              <div className="pm-canvas-wrap">
                <div className="pm-checker">
                  <div
                    className="pm-subject"
                    style={{
                      opacity: Math.max(0.2, 1 - threshold / 140),
                      filter: `blur(${Math.round(feather / 6)}px)`,
                    }}
                  />
                </div>
                <div
                  aria-label={zh ? '实时频谱' : 'Live spectrum'}
                  className="pm-spectrum"
                >
                  {spectrumBase.map((base, idx) => (
                    <div
                      className="pm-spectrum-bar"
                      key={idx}
                      style={{
                        height: `${Math.min(100, Math.max(12, Math.round((base * gain) / 100)))}%`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <aside className="pm-controls">
                <label className="pm-slider-row">
                  <span className="pm-slider-row__top">
                    <span>{zh ? '背景阈值' : 'Threshold'}</span>
                    <span className="tabular-nums">{threshold}%</span>
                  </span>
                  <input
                    max={100}
                    min={0}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    type="range"
                    value={threshold}
                  />
                </label>

                <label className="pm-slider-row">
                  <span className="pm-slider-row__top">
                    <span>{zh ? '边缘羽化' : 'Feathering'}</span>
                    <span className="tabular-nums">{feather} px</span>
                  </span>
                  <input
                    max={64}
                    min={0}
                    onChange={(e) => setFeather(Number(e.target.value))}
                    type="range"
                    value={feather}
                  />
                </label>

                <label className="pm-slider-row">
                  <span className="pm-slider-row__top">
                    <span>{zh ? '频谱增益' : 'Spectrum Gain'}</span>
                    <span className="tabular-nums">{gain}%</span>
                  </span>
                  <input
                    max={120}
                    min={20}
                    onChange={(e) => setGain(Number(e.target.value))}
                    type="range"
                    value={gain}
                  />
                </label>

                <div className="pm-composer__row">
                  <button
                    className="pm-btn"
                    onClick={() => {
                      setThreshold(42);
                      setFeather(12);
                      setGain(85);
                      setExportStatus(null);
                    }}
                    type="button"
                  >
                    {zh ? '重置参数' : 'Reset'}
                  </button>
                  <button
                    className="pm-btn pm-btn--primary"
                    onClick={() => {
                      const payload = JSON.stringify(
                        { format: exportFmt, threshold, feather, gain },
                        null,
                        2,
                      );
                      const blob = new Blob([payload], {
                        type: 'application/json',
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `w-studio-${exportFmt.toLowerCase()}.preset.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                      setExportStatus(
                        zh
                          ? `已导出 ${exportFmt} 参数预设`
                          : `Exported ${exportFmt} preset`,
                      );
                    }}
                    type="button"
                  >
                    {zh ? `导出 ${exportFmt} 预设` : `Export ${exportFmt}`}
                  </button>
                </div>
                {exportStatus && (
                  <span className="pm-badge pm-badge--ok" role="status">
                    {exportStatus}
                  </span>
                )}
              </aside>
            </div>
          </section>
        )}

        {/* 06 AUTH & COMMAND PALETTE */}
        {activeMod === 'auth' && (
          <section
            aria-label={zh ? '登录与命令面板' : 'Auth & Command Palette'}
            className="pm-surface"
          >
            <header className="pm-bar">
              <h1 className="pm-bar__title">
                {zh ? 'W-ID 登录与全局命令面板' : 'W-ID Auth & Command Palette'}
              </h1>
              <span className="pm-kbd">⌘ K</span>
            </header>

            <div className="pm-auth-grid">
              <form
                className="pm-panel"
                onSubmit={(e) => {
                  e.preventDefault();
                  setAuthStatus(
                    authMethod === 'passkey'
                      ? zh
                        ? 'Passkey 硬件验证通过'
                        : 'Passkey verified'
                      : zh
                        ? `已发送登录链接至 ${authEmail}`
                        : `Magic link sent to ${authEmail}`,
                  );
                }}
              >
                <div className="pm-pill-group">
                  <button
                    aria-pressed={authMethod === 'passkey'}
                    className="pm-pill"
                    onClick={() => setAuthMethod('passkey')}
                    type="button"
                  >
                    Passkey
                  </button>
                  <button
                    aria-pressed={authMethod === 'email'}
                    className="pm-pill"
                    onClick={() => setAuthMethod('email')}
                    type="button"
                  >
                    {zh ? '邮箱链接' : 'Magic Link'}
                  </button>
                </div>

                {authMethod === 'email' && (
                  <input
                    aria-label="Email"
                    className="pm-input"
                    onChange={(e) => setAuthEmail(e.target.value)}
                    type="email"
                    value={authEmail}
                  />
                )}

                <button className="pm-btn pm-btn--primary" type="submit">
                  {authMethod === 'passkey'
                    ? zh
                      ? '使用设备 Passkey 登录'
                      : 'Sign in with Passkey'
                    : zh
                      ? '发送登录链接'
                      : 'Send Magic Link'}
                </button>

                {authStatus && (
                  <span className="pm-badge pm-badge--ok" role="status">
                    {authStatus}
                  </span>
                )}
              </form>

              <div className="pm-panel">
                <input
                  aria-label={zh ? '搜索命令' : 'Search commands'}
                  className="pm-input"
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder={zh ? '搜索快捷操作...' : 'Type a command...'}
                  value={cmdQuery}
                />
                <div className="pm-cmd-list">
                  {filteredCommands.map((cmd) => (
                    <button
                      className="pm-cmd-item"
                      key={cmd.id}
                      onClick={() => setLastCmd(cmd.label)}
                      type="button"
                    >
                      <span>{cmd.label}</span>
                      <span className="pm-kbd">⌘ {cmd.kbd}</span>
                    </button>
                  ))}
                </div>
                {lastCmd && (
                  <span className="pm-badge pm-badge--accent" role="status">
                    {zh ? `已执行：${lastCmd}` : `Executed: ${lastCmd}`}
                  </span>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
