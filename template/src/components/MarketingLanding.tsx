import { useState } from 'react';
import type { Locale } from '../lib/preferences';

const features = [
  {
    id: 'f1',
    title: { 'zh-CN': '统一令牌与双主题', en: 'Unified Tokens & Dual Theme' },
    desc: {
      'zh-CN':
        '全站严格消费 --w-* 语义变量，浅色暖纸与深色石墨各自独立调优并内置对比度门禁。',
      en: 'Consumes --w-* semantic tokens everywhere with tuned light/dark palettes and automated WCAG AA gates.',
    },
  },
  {
    id: 'f2',
    title: { 'zh-CN': '按需拆包重交互模块', en: 'Lazy-Split Heavy Modules' },
    desc: {
      'zh-CN':
        '地图、3D、终端与频谱模块全部动态 import() 加载，基础首屏体积保持轻快可控。',
      en: 'Maps, 3D, terminal, and spectrogram engines split via dynamic import() to protect core bundle weight.',
    },
  },
  {
    id: 'f3',
    title: {
      'zh-CN': '开箱即用双语工程基线',
      en: 'Bilingual Engineering Baseline',
    },
    desc: {
      'zh-CN': '内置简体中文与英文排版节奏、等宽数字指标与 CI 全量验证流水线。',
      en: 'Ships with zh-CN/en typographic rhythm, tabular numerals, and strict CI verification.',
    },
  },
];

const faqs = [
  {
    id: 'q1',
    q: {
      'zh-CN': '非 React 静态页是否必须迁入此模板？',
      en: 'Must static non-React pages migrate to this SPA template?',
    },
    a: {
      'zh-CN':
        '不需要。纯静态文档、轻量 Worker 页面与原生应用只需共享 --w-* token 与无障碍纪律。',
      en: 'No. Static docs, lightweight Worker pages, and native apps only share --w-* tokens and a11y rules.',
    },
  },
  {
    id: 'q2',
    q: {
      'zh-CN': '如何保证线上演示不包含敏感信息？',
      en: 'How do demo prototypes avoid leaking sensitive data?',
    },
    a: {
      'zh-CN':
        '全部样例强制使用 example.invalid 等脱敏合成数据，前端遥测层自动剥离凭据字段。',
      en: 'All examples use synthetic example.invalid data and fail-safe telemetry redacts credential keys.',
    },
  },
];

export function MarketingLanding({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [annual, setAnnual] = useState(true);
  const [selectedTier, setSelectedTier] = useState<
    'starter' | 'pro' | 'enterprise'
  >('pro');
  const [showQuickstart, setShowQuickstart] = useState(false);

  const tiers = [
    {
      id: 'starter' as const,
      name: zh ? '基础版' : 'Starter',
      price: annual ? '$0' : '$0',
      summary: zh
        ? '开源与个人项目统一基线'
        : 'Unified baseline for individual projects',
    },
    {
      id: 'pro' as const,
      name: zh ? '团队版' : 'Team Pro',
      price: annual ? '$39' : '$49',
      summary: zh
        ? '多工作区治理与完整产品模块库'
        : 'Multi-workspace governance & full module kit',
    },
    {
      id: 'enterprise' as const,
      name: zh ? '企业版' : 'Enterprise',
      price: annual ? '$199' : '$249',
      summary: zh
        ? '私有化部署、SAML/SSO 与专属 SLA'
        : 'Dedicated deployment, SSO, and custom SLA',
    },
  ];

  return (
    <section
      aria-label={
        zh ? '双语营销落地页模板' : 'Bilingual Marketing Landing Template'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? '双语营销落地页模板 · W-Platform'
              : 'Bilingual Marketing Template · W-Platform'}
          </h1>
          <span className="pm-badge pm-badge--accent">SSG Ready</span>
        </div>
        <div className="pm-pill-group">
          <button
            aria-pressed={!annual}
            className="pm-pill"
            onClick={() => setAnnual(false)}
            type="button"
          >
            {zh ? '按月计费' : 'Monthly'}
          </button>
          <button
            aria-pressed={annual}
            className="pm-pill"
            onClick={() => setAnnual(true)}
            type="button"
          >
            {zh ? '按年优惠 20%' : 'Annual -20%'}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        <div className="pm-mkt-hero">
          <span className="pm-badge pm-badge--ok">
            {zh
              ? '统一前端设计语言 · 零硬编码色值'
              : 'Unified Design System · Zero Hardcoded Colors'}
          </span>
          <h2 className="pm-mkt-hero__title">
            {zh
              ? '用一套冷静精确的工程界面，交付全品类产品'
              : 'Ship every web product on one calm, precise UI foundation'}
          </h2>
          <p className="pm-mail-body">
            {zh
              ? '覆盖 AI 控制台、运维监控、3D 数字孪生与行业工作台，默认支持明暗双主题与中英双语。'
              : 'Built for AI consoles, ops monitors, 3D twins, and vertical tools with native light/dark and zh-CN/en.'}
          </p>
          <div className="pm-pill-group">
            <button
              aria-expanded={showQuickstart}
              className="pm-btn pm-btn--primary"
              onClick={() => setShowQuickstart((v) => !v)}
              type="button"
            >
              {zh ? '立即初始化项目' : 'Start with Template'}
            </button>
            <a className="pm-btn" href="#mkt-features">
              {zh ? '浏览组件规范' : 'Explore Specs'}
            </a>
          </div>
          {showQuickstart && (
            <code className="pm-md-inline-code pm-console-code">
              cp -r template/ my-app &amp;&amp; cd my-app &amp;&amp; npm ci
              &amp;&amp; npm run dev
            </code>
          )}
        </div>

        <div className="pm-plan-grid" id="mkt-features">
          {features.map((f) => (
            <article className="pm-card" key={f.id}>
              <strong>{f.title[locale]}</strong>
              <p className="pm-mail-body">{f.desc[locale]}</p>
            </article>
          ))}
        </div>

        <div className="pm-plan-grid">
          {tiers.map((tier) => (
            <button
              aria-pressed={selectedTier === tier.id}
              className="pm-card pm-card--btn"
              key={tier.id}
              onClick={() => setSelectedTier(tier.id)}
              type="button"
            >
              <div className="pm-card__actions">
                <strong>{tier.name}</strong>
                <span className="pm-badge pm-badge--accent tabular-nums">
                  {tier.price}
                  {zh ? '/月' : '/mo'}
                </span>
              </div>
              <p className="pm-mail-body">{tier.summary}</p>
            </button>
          ))}
        </div>

        <div className="pm-chunk-list">
          {faqs.map((item) => (
            <details className="pm-tool-card" key={item.id}>
              <summary>{item.q[locale]}</summary>
              <div className="pm-tool-card__body">
                <span>{item.a[locale]}</span>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
