import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import {
  ExtendedStyleShowcase,
  type ExtendedStyleId,
} from '../components/ExtendedStyleShowcase';
import { Icon } from '../components/Icon';
import { usePreferences } from '../lib/usePreferences';

export const Route = createFileRoute('/styles')({
  component: StyleLabPage,
});

type StyleId =
  | 'obsidian'
  | 'editorial'
  | 'swiss'
  | 'glass'
  | 'terminal'
  | 'botanical'
  | 'brutalist'
  | 'atelier'
  | ExtendedStyleId;

const extendedStyleIds = new Set<string>([
  'nordic',
  'cyber',
  'terracotta',
  'blueprint',
  'pastel',
  'zen',
  'quant',
  'solarpunk',
]);

type ObsidianIssue = {
  id: string;
  title: { 'zh-CN': string; en: string };
  tag: string;
  state: 'live' | 'progress' | 'warn';
  owner: string;
  latency: string;
  region: string;
  branch: string;
};

const obsidianIssues: ObsidianIssue[] = [
  {
    id: 'OPS-418',
    title: {
      'zh-CN': '边缘路由冷启动峰值优化',
      en: 'Edge router cold-start p99 reduction',
    },
    tag: 'Runtime',
    state: 'progress',
    owner: 'Lin Wei',
    latency: '18 ms',
    region: 'ap-east-1',
    branch: 'perf/edge-warm',
  },
  {
    id: 'OPS-417',
    title: {
      'zh-CN': 'W-ID 令牌轮换零中断发布',
      en: 'Zero-downtime W-ID signing key rotation',
    },
    tag: 'Security',
    state: 'live',
    owner: 'Maya Chen',
    latency: '11 ms',
    region: 'global',
    branch: 'sec/jwks-v3',
  },
  {
    id: 'OPS-416',
    title: {
      'zh-CN': 'EU 邮件中继队列积压告警',
      en: 'EU mail relay queue depth spike',
    },
    tag: 'Relay',
    state: 'warn',
    owner: 'Hao Zhang',
    latency: '114 ms',
    region: 'eu-central-1',
    branch: 'fix/relay-backoff',
  },
  {
    id: 'OPS-415',
    title: {
      'zh-CN': '图像 Worker 离屏内存回收',
      en: 'OffscreenCanvas worker buffer release',
    },
    tag: 'Client',
    state: 'live',
    owner: 'Sora Sato',
    latency: '24 ms',
    region: 'ap-northeast-1',
    branch: 'feat/canvas-gc',
  },
  {
    id: 'OPS-414',
    title: {
      'zh-CN': '全局审计日志增量归档通道',
      en: 'Incremental audit log archive pipeline',
    },
    tag: 'Data',
    state: 'progress',
    owner: 'Alex Rivera',
    latency: '39 ms',
    region: 'us-west-2',
    branch: 'data/r2-stream',
  },
];

const editorialRanges = {
  '7d': {
    metrics: [
      {
        label: { 'zh-CN': '净收入', en: 'Net Revenue' },
        val: '$84,920',
        delta: '+14.2%',
      },
      {
        label: { 'zh-CN': '活跃订阅', en: 'Subscribers' },
        val: '12,480',
        delta: '+6.8%',
      },
      {
        label: { 'zh-CN': '净留存', en: 'Net Retention' },
        val: '118.4%',
        delta: '+2.1%',
      },
      {
        label: { 'zh-CN': '平均客单', en: 'ARPU' },
        val: '$68.00',
        delta: '+4.5%',
      },
    ],
    path: 'M 0 155 C 60 142, 110 120, 175 112 C 240 104, 290 74, 360 66 C 430 58, 490 36, 560 22',
    area: 'M 0 155 C 60 142, 110 120, 175 112 C 240 104, 290 74, 360 66 C 430 58, 490 36, 560 22 L 560 185 L 0 185 Z',
  },
  '30d': {
    metrics: [
      {
        label: { 'zh-CN': '净收入', en: 'Net Revenue' },
        val: '$342,600',
        delta: '+19.6%',
      },
      {
        label: { 'zh-CN': '活跃订阅', en: 'Subscribers' },
        val: '13,190',
        delta: '+11.4%',
      },
      {
        label: { 'zh-CN': '净留存', en: 'Net Retention' },
        val: '121.0%',
        delta: '+3.4%',
      },
      {
        label: { 'zh-CN': '平均客单', en: 'ARPU' },
        val: '$71.50',
        delta: '+5.1%',
      },
    ],
    path: 'M 0 165 C 70 150, 120 138, 190 116 C 250 96, 320 92, 390 62 C 455 36, 505 40, 560 14',
    area: 'M 0 165 C 70 150, 120 138, 190 116 C 250 96, 320 92, 390 62 C 455 36, 505 40, 560 14 L 560 185 L 0 185 Z',
  },
  '12m': {
    metrics: [
      {
        label: { 'zh-CN': '年度经常性收入', en: 'ARR' },
        val: '$4.18M',
        delta: '+46.3%',
      },
      {
        label: { 'zh-CN': '活跃订阅', en: 'Subscribers' },
        val: '18,940',
        delta: '+38.9%',
      },
      {
        label: { 'zh-CN': '净留存', en: 'Net Retention' },
        val: '124.8%',
        delta: '+6.2%',
      },
      {
        label: { 'zh-CN': '平均客单', en: 'ARPU' },
        val: '$74.20',
        delta: '+9.0%',
      },
    ],
    path: 'M 0 170 C 80 164, 150 140, 220 118 C 300 94, 370 68, 440 44 C 495 26, 530 18, 560 10',
    area: 'M 0 170 C 80 164, 150 140, 220 118 C 300 94, 370 68, 440 44 C 495 26, 530 18, 560 10 L 560 185 L 0 185 Z',
  },
} as const;

type SwissTx = {
  id: string;
  merchant: string;
  plan: { 'zh-CN': string; en: string };
  status: 'paid' | 'pending' | 'refunded';
  amount: string;
  time: string;
  card: string;
};

const swissTransactions: SwissTx[] = [
  {
    id: 'TX-9021',
    merchant: 'Northstar Labs',
    plan: { 'zh-CN': '企业集群 · 年付', en: 'Enterprise · Annual' },
    status: 'paid',
    amount: '$14,400.00',
    time: '10:42',
    card: 'Visa •••• 4242',
  },
  {
    id: 'TX-9020',
    merchant: 'Kestrel Robotics',
    plan: { 'zh-CN': '专业团队 · 月付', en: 'Pro Team · Monthly' },
    status: 'paid',
    amount: '$2,890.00',
    time: '09:58',
    card: 'Amex •••• 1008',
  },
  {
    id: 'TX-9019',
    merchant: 'Aether Studio',
    plan: { 'zh-CN': '边缘流量增购包', en: 'Edge Bandwidth Pack' },
    status: 'pending',
    amount: '$640.00',
    time: '09:15',
    card: 'ACH •••• 8821',
  },
  {
    id: 'TX-9018',
    merchant: 'Solstice Cloud',
    plan: { 'zh-CN': '按量计费调整', en: 'Usage Adjustment' },
    status: 'refunded',
    amount: '-$180.00',
    time: 'Yesterday',
    card: 'Mastercard •••• 5519',
  },
];

const glassAgents = [
  {
    id: 'ag-1',
    name: 'Atlas Coder',
    model: 'claude-4.5',
    state: { 'zh-CN': '运行中', en: 'Running' },
    tokens: '42.8k tok',
    latency: '0.9s',
  },
  {
    id: 'ag-2',
    name: 'Vega Reviewer',
    model: 'gpt-5-mini',
    state: { 'zh-CN': '待命', en: 'Ready' },
    tokens: '18.4k tok',
    latency: '0.4s',
  },
  {
    id: 'ag-3',
    name: 'Pulse Analyst',
    model: 'gemini-3-pro',
    state: { 'zh-CN': '运行中', en: 'Running' },
    tokens: '91.2k tok',
    latency: '1.2s',
  },
];

const dockItems: {
  id: StyleId;
  dot: string;
  label: { 'zh-CN': string; en: string };
}[] = [
  {
    id: 'obsidian',
    dot: '#818cf8',
    label: { 'zh-CN': '01 暗夜指令', en: '01 Obsidian' },
  },
  {
    id: 'editorial',
    dot: '#b4431c',
    label: { 'zh-CN': '02 纸墨画廊', en: '02 Editorial' },
  },
  {
    id: 'swiss',
    dot: '#2563eb',
    label: { 'zh-CN': '03 瑞士蓝格', en: '03 Swiss Bento' },
  },
  {
    id: 'glass',
    dot: '#38bdf8',
    label: { 'zh-CN': '04 空间流体', en: '04 Spatial Glass' },
  },
  {
    id: 'terminal',
    dot: '#4ade80',
    label: { 'zh-CN': '05 终端极客', en: '05 Terminal' },
  },
  {
    id: 'botanical',
    dot: '#2d6a4f',
    label: { 'zh-CN': '06 森系自然', en: '06 Botanical' },
  },
  {
    id: 'brutalist',
    dot: '#fde047',
    label: { 'zh-CN': '07 工业硬朗', en: '07 Brutalist' },
  },
  {
    id: 'atelier',
    dot: '#d4af37',
    label: { 'zh-CN': '08 暖金黑曜', en: '08 Atelier' },
  },
  {
    id: 'nordic',
    dot: '#60a5fa',
    label: { 'zh-CN': '09 极简北欧', en: '09 Nordic' },
  },
  {
    id: 'cyber',
    dot: '#e879f9',
    label: { 'zh-CN': '10 赛博霓虹', en: '10 Cyber' },
  },
  {
    id: 'terracotta',
    dot: '#ea580c',
    label: { 'zh-CN': '11 陶土工艺', en: '11 Terracotta' },
  },
  {
    id: 'blueprint',
    dot: '#38bdf8',
    label: { 'zh-CN': '12 蓝图工程', en: '12 Blueprint' },
  },
  {
    id: 'pastel',
    dot: '#f472b6',
    label: { 'zh-CN': '13 柔雾粉彩', en: '13 Pastel' },
  },
  {
    id: 'zen',
    dot: '#94a3b8',
    label: { 'zh-CN': '14 日式禅墨', en: '14 Zen' },
  },
  {
    id: 'quant',
    dot: '#2dd4bf',
    label: { 'zh-CN': '15 金融终端', en: '15 Quant' },
  },
  {
    id: 'solarpunk',
    dot: '#4ade80',
    label: { 'zh-CN': '16 太阳朋克', en: '16 Solarpunk' },
  },
];

const botanicalInitialTasks = [
  {
    id: 't1',
    title: { 'zh-CN': '设计令牌对比度复核', en: 'Token contrast sign-off' },
    tag: { 'zh-CN': '规范', en: 'Spec' },
    done: true,
  },
  {
    id: 't2',
    title: {
      'zh-CN': '边缘路由灰度切流 25%',
      en: 'Shift 25% edge canary traffic',
    },
    tag: { 'zh-CN': '发布', en: 'Release' },
    done: true,
  },
  {
    id: 't3',
    title: {
      'zh-CN': '移动端手势与键盘回归',
      en: 'Mobile touch & keyboard pass',
    },
    tag: { 'zh-CN': '质检', en: 'QA' },
    done: false,
  },
  {
    id: 't4',
    title: {
      'zh-CN': '归档第四季度性能基线',
      en: 'Archive Q4 latency baseline',
    },
    tag: { 'zh-CN': '指标', en: 'Metrics' },
    done: false,
  },
];

const atelierPortfolios = {
  all: {
    total: '$14,820,400',
    cards: [
      {
        name: { 'zh-CN': '核心股权', en: 'Core Equities' },
        val: '$7,410,000',
        y: '+14.8% YTD',
      },
      {
        name: { 'zh-CN': '主权债券', en: 'Sovereign Fixed' },
        val: '$4,920,400',
        y: '+5.2% APY',
      },
      {
        name: { 'zh-CN': '私募配置', en: 'Private Ventures' },
        val: '$2,490,000',
        y: '+22.4% IRR',
      },
    ],
  },
  liquid: {
    total: '$12,330,400',
    cards: [
      {
        name: { 'zh-CN': '美元现金池', en: 'USD Treasury' },
        val: '$3,120,000',
        y: '+4.9% APY',
      },
      {
        name: { 'zh-CN': '全球蓝筹', en: 'Global Large Cap' },
        val: '$6,410,400',
        y: '+13.1% YTD',
      },
      {
        name: { 'zh-CN': '黄金现货', en: 'Bullion Reserve' },
        val: '$2,800,000',
        y: '+9.6% YTD',
      },
    ],
  },
} as const;

function StyleLabPage() {
  const { locale, stylePreset = 'default', setStylePreset } = usePreferences();
  const zh = locale === 'zh-CN';

  const [styleId, setStyleId] = useState<StyleId>(
    stylePreset !== 'default' ? stylePreset : 'obsidian',
  );

  // Style 1: Obsidian state
  const [obsFilter, setObsFilter] = useState<
    'all' | 'live' | 'progress' | 'warn'
  >('all');
  const [obsItems, setObsItems] = useState<ObsidianIssue[]>(obsidianIssues);
  const [obsSelectedId, setObsSelectedId] = useState('OPS-418');

  // Style 2: Editorial state
  const [edRange, setEdRange] = useState<'7d' | '30d' | '12m'>('30d');

  // Style 3: Swiss Bento state
  const [swFilter, setSwFilter] = useState<
    'all' | 'paid' | 'pending' | 'refunded'
  >('all');
  const [swSelectedId, setSwSelectedId] = useState('TX-9021');

  // Style 4: Spatial Glass state
  const [glActiveAgent, setGlActiveAgent] = useState('ag-1');
  const [glPausedRuns, setGlPausedRuns] = useState<Record<string, boolean>>({});

  // Style 5: Terminal Mono state
  const [tmLevel, setTmLevel] = useState<'ALL' | 'INFO' | 'WARN'>('ALL');

  // Style 6: Botanical state
  const [btTasks, setBtTasks] = useState(botanicalInitialTasks);

  // Style 7: Neo-Brutalist state
  const [brModules, setBrModules] = useState<Record<string, boolean>>({
    edge: true,
    waf: true,
    canary: false,
  });

  // Style 8: Luxury Atelier state
  const [atBucket, setAtBucket] = useState<'all' | 'liquid'>('all');

  // Styles 9–16: Extended preview toggles preserved across comparisons
  const [extToggles, setExtToggles] = useState<Record<string, boolean>>({});

  const btDoneCount = btTasks.filter((t) => t.done).length;
  const btPercent = Math.round((btDoneCount / btTasks.length) * 100);
  const brEnabledCount = Object.values(brModules).filter(Boolean).length;

  const visibleObs = obsItems.filter((item) =>
    obsFilter === 'all' ? true : item.state === obsFilter,
  );
  const selectedObs =
    visibleObs.find((i) => i.id === obsSelectedId) ?? visibleObs[0];

  const visibleTx = swissTransactions.filter((tx) =>
    swFilter === 'all' ? true : tx.status === swFilter,
  );
  const selectedTx =
    visibleTx.find((t) => t.id === swSelectedId) ?? visibleTx[0];

  function promoteObsIssue(id: string) {
    setObsItems((curr) =>
      curr.map((item) =>
        item.id === id
          ? {
              ...item,
              state: item.state === 'live' ? 'progress' : 'live',
            }
          : item,
      ),
    );
  }

  return (
    <div className={`lab-root lab-root--${styleId}`}>
      <div className="lab-canvas">
        {/* ================= STYLE 1: OBSIDIAN PRECISION ================= */}
        {styleId === 'obsidian' && (
          <section aria-label="Obsidian Precision" className="obs-frame">
            <aside className="obs-rail">
              <div className="obs-brand">
                <span className="obs-brand__id">
                  <span className="obs-brand__glyph">W</span>
                  <span>W-Cloud Ops</span>
                </span>
                <span className="obs-kbd">⌘K</span>
              </div>

              <div className="obs-nav">
                {(
                  [
                    {
                      id: 'all',
                      label: zh ? '全部任务' : 'All Streams',
                      count: obsItems.length,
                    },
                    {
                      id: 'progress',
                      label: zh ? '进行中' : 'In Flight',
                      count: obsItems.filter((i) => i.state === 'progress')
                        .length,
                    },
                    {
                      id: 'live',
                      label: zh ? '已上线' : 'Live',
                      count: obsItems.filter((i) => i.state === 'live').length,
                    },
                    {
                      id: 'warn',
                      label: zh ? '异常告警' : 'Alerts',
                      count: obsItems.filter((i) => i.state === 'warn').length,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    className="obs-nav__btn"
                    data-active={obsFilter === tab.id}
                    key={tab.id}
                    onClick={() => setObsFilter(tab.id)}
                    type="button"
                  >
                    <span>{tab.label}</span>
                    <span className="obs-kbd tabular-nums">{tab.count}</span>
                  </button>
                ))}
              </div>

              <div className="obs-rail__stats">
                <div className="obs-rail__row">
                  <span>{zh ? '全球可用率' : 'Uptime'}</span>
                  <strong>99.99%</strong>
                </div>
                <div className="obs-rail__row">
                  <span>P99</span>
                  <strong>24 ms</strong>
                </div>
                <div className="obs-rail__row">
                  <span>{zh ? '活跃节点' : 'Edge PoPs'}</span>
                  <strong>312</strong>
                </div>
              </div>
            </aside>

            <div className="obs-main">
              <header className="obs-head">
                <div className="obs-head__left">
                  <h1 className="obs-head__title">
                    {zh ? '生产发布队列' : 'Production Queue'}
                  </h1>
                  <span className="obs-kbd tabular-nums">
                    {visibleObs.length}
                  </span>
                </div>
                <div className="obs-pills">
                  {(['all', 'progress', 'live', 'warn'] as const).map((f) => (
                    <button
                      className="obs-pill"
                      data-active={obsFilter === f}
                      key={f}
                      onClick={() => setObsFilter(f)}
                      type="button"
                    >
                      {f === 'all'
                        ? zh
                          ? '全部'
                          : 'All'
                        : f === 'progress'
                          ? zh
                            ? '进行中'
                            : 'Active'
                          : f === 'live'
                            ? zh
                              ? '已发布'
                              : 'Live'
                            : zh
                              ? '告警'
                              : 'Alert'}
                    </button>
                  ))}
                </div>
              </header>

              <div className="obs-list">
                {visibleObs.map((item) => (
                  <button
                    className="obs-item"
                    data-selected={selectedObs?.id === item.id}
                    key={item.id}
                    onClick={() => setObsSelectedId(item.id)}
                    type="button"
                  >
                    <span className="obs-item__id">{item.id}</span>
                    <span className="obs-item__title">
                      {item.title[locale]}
                    </span>
                    <span className="obs-tag">{item.tag}</span>
                    <span className="obs-state">
                      <span
                        aria-hidden="true"
                        className={`obs-state-dot obs-state-dot--${item.state}`}
                      />
                      <span>
                        {item.state === 'live'
                          ? zh
                            ? '已发布'
                            : 'Live'
                          : item.state === 'progress'
                            ? zh
                              ? '进行中'
                              : 'Active'
                            : zh
                              ? '告警'
                              : 'Alert'}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {selectedObs && (
              <aside className="obs-detail">
                <div>
                  <span className="obs-detail__code">{selectedObs.id}</span>
                  <h2 className="obs-detail__title">
                    {selectedObs.title[locale]}
                  </h2>
                </div>

                <div className="obs-kv">
                  <div className="obs-kv__row">
                    <span>{zh ? '负责人' : 'Owner'}</span>
                    <strong>{selectedObs.owner}</strong>
                  </div>
                  <div className="obs-kv__row">
                    <span>{zh ? '区域' : 'Region'}</span>
                    <strong className="tabular-nums">
                      {selectedObs.region}
                    </strong>
                  </div>
                  <div className="obs-kv__row">
                    <span>{zh ? '延迟' : 'Latency'}</span>
                    <strong className="tabular-nums">
                      {selectedObs.latency}
                    </strong>
                  </div>
                  <div className="obs-kv__row">
                    <span>{zh ? '分支' : 'Branch'}</span>
                    <strong>{selectedObs.branch}</strong>
                  </div>
                </div>

                <button
                  className="obs-action-btn"
                  onClick={() => promoteObsIssue(selectedObs.id)}
                  type="button"
                >
                  {selectedObs.state === 'live'
                    ? zh
                      ? '回退至灰度'
                      : 'Move to Canary'
                    : zh
                      ? '推送至生产'
                      : 'Promote to Live'}
                </button>
              </aside>
            )}
          </section>
        )}

        {/* ================= STYLE 2: ALABASTER EDITORIAL ================= */}
        {styleId === 'editorial' && (
          <section aria-label="Alabaster Editorial" className="ed-shell">
            <header className="ed-header">
              <div>
                <span className="ed-kicker">
                  {zh
                    ? '2026 第四季度 · 经营简报'
                    : 'Q4 2026 · Executive Ledger'}
                </span>
                <h1 className="ed-title">
                  {zh ? '营收与订阅增长' : 'Revenue & Retention'}
                </h1>
              </div>

              <div className="ed-range">
                {(['7d', '30d', '12m'] as const).map((r) => (
                  <button
                    className="ed-range__btn"
                    data-active={edRange === r}
                    key={r}
                    onClick={() => setEdRange(r)}
                    type="button"
                  >
                    {r === '7d'
                      ? zh
                        ? '7 天'
                        : '7D'
                      : r === '30d'
                        ? zh
                          ? '30 天'
                          : '30D'
                        : zh
                          ? '12 个月'
                          : '12M'}
                  </button>
                ))}
              </div>
            </header>

            <div className="ed-metrics">
              {editorialRanges[edRange].metrics.map((m) => (
                <div className="ed-metric" key={m.label.en}>
                  <span className="ed-metric__label">{m.label[locale]}</span>
                  <strong className="ed-metric__value tabular-nums">
                    {m.val}
                  </strong>
                  <span className="ed-metric__delta tabular-nums">
                    {m.delta}
                  </span>
                </div>
              ))}
            </div>

            <div className="ed-body">
              <div className="ed-chart-box">
                <div className="ed-chart-head">
                  <h2>
                    {zh ? '净经常性收入曲线' : 'Net Recurring Trajectory'}
                  </h2>
                  <span className="ed-metric__delta tabular-nums">USD</span>
                </div>
                <svg
                  aria-label="Revenue trend"
                  className="ed-svg"
                  viewBox="0 0 560 185"
                >
                  <defs>
                    <linearGradient id="edFill" x1="0" x2="0" y1="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#b4431c"
                        stopOpacity="0.22"
                      />
                      <stop offset="100%" stopColor="#b4431c" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={editorialRanges[edRange].area} fill="url(#edFill)" />
                  <path
                    d={editorialRanges[edRange].path}
                    fill="none"
                    stroke="#b4431c"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>

              <div className="ed-ledger">
                <div className="ed-ledger__head">
                  <span>{zh ? '核心客户账户' : 'Top Accounts'}</span>
                  <span>MRR</span>
                </div>
                {[
                  {
                    name: 'Monolith Press',
                    tier: zh ? '企业版 · 84 席' : 'Enterprise · 84 seats',
                    amt: '$12,600',
                  },
                  {
                    name: 'Atelier Koto',
                    tier: zh ? '企业版 · 62 席' : 'Enterprise · 62 seats',
                    amt: '$9,300',
                  },
                  {
                    name: 'Meridian Audio',
                    tier: zh ? '专业版 · 45 席' : 'Pro · 45 seats',
                    amt: '$5,400',
                  },
                  {
                    name: 'Fjord Studio',
                    tier: zh ? '专业版 · 31 席' : 'Pro · 31 seats',
                    amt: '$3,720',
                  },
                ].map((row) => (
                  <div className="ed-ledger__row" key={row.name}>
                    <div className="ed-ledger__name">
                      <strong>{row.name}</strong>
                      <span>{row.tier}</span>
                    </div>
                    <span className="ed-ledger__amt tabular-nums">
                      {row.amt}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= STYLE 3: COBALT SWISS BENTO ================= */}
        {styleId === 'swiss' && (
          <section aria-label="Cobalt Swiss Bento" className="sw-grid">
            <article className="sw-card sw-card--hero">
              <div>
                <span className="sw-hero-label">
                  {zh ? '可结算余额 · W-Pay' : 'Available Balance · W-Pay'}
                </span>
                <p className="sw-hero-amount tabular-nums">$186,420.50</p>
              </div>
              <div className="sw-hero-foot">
                <span>
                  {zh
                    ? '下一笔自动打款 · 周一 08:00'
                    : 'Next payout · Mon 08:00'}
                </span>
                <span className="sw-hero-chip tabular-nums">+18.4%</span>
              </div>
            </article>

            <article className="sw-card sw-card--chart">
              <div className="sw-tx-head">
                <h2>{zh ? '本周结算量' : 'Weekly Volume'}</h2>
                <span className="sw-pill sw-pill--paid tabular-nums">
                  $64.2k
                </span>
              </div>
              <div className="sw-bars">
                {[
                  { d: zh ? '周一' : 'Mon', h: 48 },
                  { d: zh ? '周二' : 'Tue', h: 64 },
                  { d: zh ? '周三' : 'Wed', h: 58 },
                  { d: zh ? '周四' : 'Thu', h: 86 },
                  { d: zh ? '周五' : 'Fri', h: 100, peak: true },
                  { d: zh ? '周六' : 'Sat', h: 62 },
                  { d: zh ? '周日' : 'Sun', h: 74 },
                ].map((bar) => (
                  <div className="sw-bar" key={bar.d}>
                    <div className="sw-bar__track">
                      <div
                        className="sw-bar__fill"
                        data-peak={bar.peak ? 'true' : undefined}
                        style={{ height: `${bar.h}%` }}
                      />
                    </div>
                    <span className="sw-bar__lbl">{bar.d}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="sw-card sw-card--table">
              <div className="sw-tx-head">
                <h2>{zh ? '实时交易流水' : 'Live Transactions'}</h2>
                <div className="sw-filter-group">
                  {(['all', 'paid', 'pending', 'refunded'] as const).map(
                    (f) => (
                      <button
                        className="sw-filter-btn"
                        data-active={swFilter === f}
                        key={f}
                        onClick={() => setSwFilter(f)}
                        type="button"
                      >
                        {f === 'all'
                          ? zh
                            ? '全部'
                            : 'All'
                          : f === 'paid'
                            ? zh
                              ? '已入账'
                              : 'Paid'
                            : f === 'pending'
                              ? zh
                                ? '处理中'
                                : 'Pending'
                              : zh
                                ? '已退款'
                                : 'Refunded'}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div>
                {visibleTx.map((tx) => (
                  <button
                    className="sw-tx-row"
                    data-selected={selectedTx?.id === tx.id}
                    key={tx.id}
                    onClick={() => setSwSelectedId(tx.id)}
                    type="button"
                  >
                    <span className="sw-tx-merchant">
                      <strong>{tx.merchant}</strong>
                      <span>{tx.plan[locale]}</span>
                    </span>
                    <span className={`sw-pill sw-pill--${tx.status}`}>
                      {tx.status === 'paid'
                        ? zh
                          ? '已入账'
                          : 'Paid'
                        : tx.status === 'pending'
                          ? zh
                            ? '处理中'
                            : 'Pending'
                          : zh
                            ? '已退款'
                            : 'Refunded'}
                    </span>
                    <span className="sw-tx-amt tabular-nums">{tx.amount}</span>
                  </button>
                ))}
              </div>
            </article>

            {selectedTx && (
              <aside className="sw-card sw-card--receipt">
                <span className="sw-pill sw-pill--paid">{selectedTx.id}</span>
                <div className="sw-receipt-amt tabular-nums">
                  {selectedTx.amount}
                </div>
                <div className="sw-receipt-meta">
                  <div>
                    <span>{zh ? '商户' : 'Merchant'}</span>
                    <strong>{selectedTx.merchant}</strong>
                  </div>
                  <div>
                    <span>{zh ? '支付方式' : 'Method'}</span>
                    <strong>{selectedTx.card}</strong>
                  </div>
                  <div>
                    <span>{zh ? '时间' : 'Time'}</span>
                    <strong className="tabular-nums">{selectedTx.time}</strong>
                  </div>
                </div>
              </aside>
            )}
          </section>
        )}

        {/* ================= STYLE 4: SPATIAL NEO-GLASS ================= */}
        {styleId === 'glass' && (
          <section aria-label="Spatial Neo-Glass" className="gl-layout">
            <aside className="gl-rail">
              {(
                [
                  { id: 'ag-1', icon: 'sparkles' },
                  { id: 'ag-2', icon: 'layers' },
                  { id: 'ag-3', icon: 'activity' },
                ] as const
              ).map((item) => (
                <button
                  aria-label={item.id}
                  className="gl-rail__dot"
                  data-active={glActiveAgent === item.id}
                  key={item.id}
                  onClick={() => setGlActiveAgent(item.id)}
                  type="button"
                >
                  <Icon name={item.icon} />
                </button>
              ))}
            </aside>

            <div className="gl-main">
              <div className="gl-surface">
                <div className="gl-top">
                  <h1>{zh ? 'W-Studio 智能体集群' : 'W-Studio Agents'}</h1>
                  <span className="gl-pulse">
                    <i />
                    <span>{zh ? '3 个在线' : '3 Online'}</span>
                  </span>
                </div>
              </div>

              <div className="gl-agents">
                {glassAgents.map((agent) => (
                  <button
                    className="gl-agent"
                    data-active={glActiveAgent === agent.id}
                    key={agent.id}
                    onClick={() => setGlActiveAgent(agent.id)}
                    type="button"
                  >
                    <div className="gl-agent__head">
                      <strong>{agent.name}</strong>
                      <span className="gl-pulse">
                        <i />
                        <span>{agent.state[locale]}</span>
                      </span>
                    </div>
                    <div className="gl-agent__stat tabular-nums">
                      <span>{agent.model}</span>
                      <span>
                        {agent.tokens} · {agent.latency}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="gl-surface">
                <div className="gl-queue">
                  {[
                    {
                      id: 'run-1',
                      title: zh
                        ? '设计令牌自动化对比度审计'
                        : 'Automated WCAG contrast audit',
                      meta: 'Atlas Coder · 98%',
                    },
                    {
                      id: 'run-2',
                      title: zh
                        ? '边缘节点金丝雀流量回放'
                        : 'Canary edge replay · ap-east',
                      meta: 'Pulse Analyst · 64%',
                    },
                    {
                      id: 'run-3',
                      title: zh
                        ? 'PR #4 跨端布局视觉回归'
                        : 'Cross-viewport visual regression',
                      meta: 'Vega Reviewer · 100%',
                    },
                  ].map((run) => {
                    const paused = Boolean(glPausedRuns[run.id]);
                    return (
                      <div className="gl-run" key={run.id}>
                        <div>
                          <strong>{run.title}</strong>
                          <div className="gl-agent__stat">{run.meta}</div>
                        </div>
                        <button
                          className="gl-run__btn"
                          onClick={() =>
                            setGlPausedRuns((curr) => ({
                              ...curr,
                              [run.id]: !curr[run.id],
                            }))
                          }
                          type="button"
                        >
                          {paused
                            ? zh
                              ? '继续'
                              : 'Resume'
                            : zh
                              ? '暂停'
                              : 'Pause'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ================= STYLE 5: TERMINAL MONO ================= */}
      {styleId === 'terminal' && (
        <section aria-label="Terminal Mono" className="tm-frame">
          <header className="tm-bar">
            <span className="tm-bar__title">
              W-TELEMETRY // CLUSTER-AP-EAST-01
            </span>
            <div className="tm-bar__controls">
              {(['ALL', 'INFO', 'WARN'] as const).map((lvl) => (
                <button
                  aria-pressed={tmLevel === lvl}
                  className="tm-btn"
                  data-active={tmLevel === lvl}
                  key={lvl}
                  onClick={() => setTmLevel(lvl)}
                  type="button"
                >
                  {lvl}
                </button>
              ))}
            </div>
          </header>

          <div className="tm-grid">
            <div className="tm-cell">
              <span>REQ/SEC</span>
              <strong className="tabular-nums">48,290</strong>
            </div>
            <div className="tm-cell">
              <span>P99 LATENCY</span>
              <strong className="tabular-nums">19.4 ms</strong>
            </div>
            <div className="tm-cell">
              <span>CPU LOAD</span>
              <strong className="tabular-nums">38.2%</strong>
            </div>
            <div className="tm-cell">
              <span>ERR BUDGET</span>
              <strong className="tabular-nums">99.97%</strong>
            </div>
          </div>

          <div className="tm-body">
            <div className="tm-logs">
              {[
                {
                  ts: '14:02:11',
                  lvl: 'INFO',
                  msg: 'edge-gw-04 promoted release sha=4764549',
                },
                {
                  ts: '14:02:09',
                  lvl: 'WARN',
                  msg: 'eu-relay-02 queue_depth=812 threshold=750',
                },
                {
                  ts: '14:02:04',
                  lvl: 'INFO',
                  msg: 'kv-sync replicated 14,200 keys in 42ms',
                },
                {
                  ts: '14:01:58',
                  lvl: 'INFO',
                  msg: 'tls-cert renewed *.w-world.dev (90d)',
                },
                {
                  ts: '14:01:51',
                  lvl: 'WARN',
                  msg: 'ap-pop-11 cache_hit_ratio dipped to 91.4%',
                },
              ]
                .filter((row) => tmLevel === 'ALL' || row.lvl === tmLevel)
                .map((row) => (
                  <div
                    className="tm-log-row"
                    data-level={row.lvl}
                    key={row.ts + row.msg}
                  >
                    <span className="tabular-nums">{row.ts}</span>
                    <span className="tm-lvl">{row.lvl}</span>
                    <span>{row.msg}</span>
                  </div>
                ))}
            </div>

            <div className="tm-nodes">
              {[
                { id: 'NODE-HKG-01', load: 42 },
                { id: 'NODE-TYO-02', load: 56 },
                { id: 'NODE-FRA-03', load: 78 },
                { id: 'NODE-SJC-04', load: 31 },
              ].map((n) => (
                <div className="tm-node" key={n.id}>
                  <div className="tm-node__top tabular-nums">
                    <span>{n.id}</span>
                    <span>{n.load}%</span>
                  </div>
                  <div className="tm-node__bar">
                    <i style={{ width: `${n.load}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= STYLE 6: BOTANICAL CALM ================= */}
      {styleId === 'botanical' && (
        <section aria-label="Botanical Calm" className="bt-layout">
          <div className="bt-card">
            <header className="bt-head">
              <h1>{zh ? '本周发布清单' : 'Weekly Release Rhythm'}</h1>
              <span className="bt-pill tabular-nums">
                {btDoneCount} / {btTasks.length}
              </span>
            </header>

            <div className="bt-tasks">
              {btTasks.map((task) => (
                <button
                  aria-pressed={task.done}
                  className="bt-task"
                  data-done={task.done}
                  key={task.id}
                  onClick={() =>
                    setBtTasks((curr) =>
                      curr.map((item) =>
                        item.id === task.id
                          ? { ...item, done: !item.done }
                          : item,
                      ),
                    )
                  }
                  type="button"
                >
                  <span className="bt-task__left">
                    <span aria-hidden="true" className="bt-check">
                      {task.done && <Icon name="check" />}
                    </span>
                    <strong>{task.title[locale]}</strong>
                  </span>
                  <span className="bt-tag">{task.tag[locale]}</span>
                </button>
              ))}
            </div>
          </div>

          <aside className="bt-side">
            <div className="bt-card">
              <div className="bt-head">
                <strong>{zh ? '完成进度' : 'Completion'}</strong>
                <span className="bt-pill tabular-nums">{btPercent}%</span>
              </div>
              <div className="bt-progress-track">
                <div
                  className="bt-progress-fill"
                  style={{ width: `${btPercent}%` }}
                />
              </div>
              <div className="bt-stat-row">
                <div className="bt-stat">
                  <span>{zh ? '深度专注' : 'Deep Focus'}</span>
                  <strong className="tabular-nums">6.4 h</strong>
                </div>
                <div className="bt-stat">
                  <span>{zh ? '发布健康度' : 'Release Score'}</span>
                  <strong className="tabular-nums">98</strong>
                </div>
              </div>
            </div>
          </aside>
        </section>
      )}

      {/* ================= STYLE 7: NEO-BRUTALIST GRID ================= */}
      {styleId === 'brutalist' && (
        <section aria-label="Neo-Brutalist Grid" className="br-grid">
          <article className="br-box br-box--yellow">
            <div>
              <span className="br-kicker">BUILD // V2.14</span>
              <p className="br-big tabular-nums">
                {brEnabledCount}/3 {zh ? '模块就绪' : 'READY'}
              </p>
            </div>
            <span className="br-kicker">W-LAUNCHPAD</span>
          </article>

          <article className="br-box br-box--coral">
            <div className="br-switches">
              {(
                [
                  { id: 'edge', label: zh ? '边缘缓存' : 'EDGE CACHE' },
                  { id: 'waf', label: zh ? '安全防护' : 'WAF SHIELD' },
                  { id: 'canary', label: zh ? '灰度放量' : 'CANARY 10%' },
                ] as const
              ).map((mod) => {
                const on = Boolean(brModules[mod.id]);
                return (
                  <button
                    aria-pressed={on}
                    className="br-mod"
                    data-on={on}
                    key={mod.id}
                    onClick={() =>
                      setBrModules((curr) => ({
                        ...curr,
                        [mod.id]: !curr[mod.id],
                      }))
                    }
                    type="button"
                  >
                    <strong>{mod.label}</strong>
                    <span className="br-mod__state">{on ? 'ON' : 'OFF'}</span>
                  </button>
                );
              })}
            </div>
          </article>

          <article className="br-box br-box--full">
            <div className="br-strip">
              <div className="br-meter">
                <span>TTFB</span>
                <strong className="tabular-nums">22 ms</strong>
              </div>
              <div className="br-meter">
                <span>BUNDLE</span>
                <strong className="tabular-nums">105 KB</strong>
              </div>
              <div className="br-meter">
                <span>TESTS</span>
                <strong className="tabular-nums">80 PASS</strong>
              </div>
              <div className="br-meter">
                <span>UPTIME</span>
                <strong className="tabular-nums">99.99%</strong>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* ================= STYLE 8: LUXURY ATELIER ================= */}
      {styleId === 'atelier' && (
        <section aria-label="Luxury Atelier" className="at-frame">
          <header className="at-top">
            <div>
              <span className="at-label">
                {zh
                  ? '私人资产总览 · W-PRIVATE'
                  : 'PRIVATE PORTFOLIO · W-PRIVATE'}
              </span>
              <p className="at-total tabular-nums">
                {atelierPortfolios[atBucket].total}
              </p>
            </div>
            <div className="at-tabs">
              <button
                aria-pressed={atBucket === 'all'}
                className="at-tab"
                data-active={atBucket === 'all'}
                onClick={() => setAtBucket('all')}
                type="button"
              >
                {zh ? '全部资产' : 'All Assets'}
              </button>
              <button
                aria-pressed={atBucket === 'liquid'}
                className="at-tab"
                data-active={atBucket === 'liquid'}
                onClick={() => setAtBucket('liquid')}
                type="button"
              >
                {zh ? '高流动性' : 'Liquid Only'}
              </button>
            </div>
          </header>

          <div className="at-cards">
            {atelierPortfolios[atBucket].cards.map((card) => (
              <article className="at-card" key={card.name.en}>
                <span className="at-card__name">{card.name[locale]}</span>
                <strong className="at-card__val tabular-nums">
                  {card.val}
                </strong>
                <span className="at-card__yield tabular-nums">{card.y}</span>
              </article>
            ))}
          </div>
        </section>
      )}
      {extendedStyleIds.has(styleId) && (
        <div className="lab-canvas">
          <ExtendedStyleShowcase
            locale={locale}
            onToggle={(id, nextValue) =>
              setExtToggles((prev) => ({ ...prev, [id]: nextValue }))
            }
            styleId={styleId as ExtendedStyleId}
            toggles={extToggles}
          />
        </div>
      )}
      {/* Floating bottom style switcher dock */}
      <div
        aria-label={zh ? '切换设计风格' : 'Switch design style'}
        className="lab-dock"
        role="group"
      >
        <button
          aria-pressed={stylePreset === styleId}
          className="lab-dock__btn lab-dock__apply"
          onClick={() =>
            setStylePreset?.(stylePreset === styleId ? 'default' : styleId)
          }
          type="button"
        >
          {stylePreset === styleId
            ? zh
              ? '✓ 已应用到全局（恢复默认）'
              : '✓ Applied Globally (Reset)'
            : zh
              ? '应用到全局'
              : 'Apply Globally'}
        </button>
        {dockItems.map((item) => (
          <button
            aria-pressed={styleId === item.id}
            className="lab-dock__btn"
            key={item.id}
            onClick={() => setStyleId(item.id)}
            type="button"
          >
            <span
              aria-hidden="true"
              className="lab-dock__dot"
              style={{ background: item.dot }}
            />
            <span>{item.label[locale]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
