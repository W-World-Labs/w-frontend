import { useState } from 'react';
import type { Locale } from '../lib/preferences';

interface RsiStage {
  id: string;
  idx: string;
  name: { 'zh-CN': string; en: string };
  metric: { 'zh-CN': string; en: string };
  detail: { 'zh-CN': string; en: string };
}

const rsiStages: RsiStage[] = [
  {
    id: 'collect',
    idx: '01',
    name: { 'zh-CN': '线上轨迹采集', en: 'Trace Collection' },
    metric: { 'zh-CN': '12,480 条轨迹', en: '12,480 traces' },
    detail: {
      'zh-CN':
        '捕获生产环境低分反馈、工具超时与人工纠正样本，脱敏后进入候选池。',
      en: 'Captures low-rated production turns, tool timeouts, and human edits after PII redaction.',
    },
  },
  {
    id: 'cluster',
    idx: '02',
    name: { 'zh-CN': '失败模式聚类', en: 'Failure Clustering' },
    metric: { 'zh-CN': '6 类根因簇', en: '6 failure clusters' },
    detail: {
      'zh-CN':
        '自动归并高频失误（表格溢出、引用错位、工具参数漏填）并按影响面排序。',
      en: 'Groups recurring errors (table overflow, citation mismatch, tool schema miss) by impact.',
    },
  },
  {
    id: 'synthesize',
    idx: '03',
    name: { 'zh-CN': '合成数据与策略微调', en: 'Synthesis & Tuning' },
    metric: { 'zh-CN': '1,840 组对比样本', en: '1,840 preference pairs' },
    detail: {
      'zh-CN':
        '基于验证通过的修复轨迹生成 DPO 偏好对与系统提示词补丁，形成候选版本。',
      en: 'Synthesizes DPO preference pairs and prompt/policy patches from verified fixes.',
    },
  },
  {
    id: 'eval',
    idx: '04',
    name: { 'zh-CN': '离线基准门禁', en: 'Eval Gate Suite' },
    metric: { 'zh-CN': '4/4 门禁通过', en: '4/4 gates passed' },
    detail: {
      'zh-CN':
        '在固定回归集上对比准确率、幻觉率、安全红线与尾延迟，任一退化即拦截。',
      en: 'Benchmarks accuracy, hallucination, safety, and tail latency; blocks on any regression.',
    },
  },
  {
    id: 'promote',
    idx: '05',
    name: { 'zh-CN': '灰度晋级与回滚', en: 'Canary Promote' },
    metric: { 'zh-CN': '自动监控 24h', en: '24h auto-guard' },
    detail: {
      'zh-CN':
        '候选策略按 10% → 100% 自动晋级，若线上指标回落则秒级回滚至上版基线。',
      en: 'Promotes candidate policy 10% → 100% with automatic rollback on live degradation.',
    },
  },
];

export function RsiSelfImproveLoop({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [cycle, setCycle] = useState(14);
  const [activeStageId, setActiveStageId] = useState('eval');
  const [passRate, setPassRate] = useState(94.6);
  const [hallucination, setHallucination] = useState(1.2);
  const [promotedVer, setPromotedVer] = useState('v2.14');
  const [prevProdVer, setPrevProdVer] = useState('v2.13');
  const [candidateVer, setCandidateVer] = useState('v2.15-rc1');
  const [gateStatus, setGateStatus] = useState<
    'ready' | 'promoted' | 'rolled_back'
  >('ready');

  const activeStage =
    rsiStages.find((s) => s.id === activeStageId) ?? rsiStages[0];

  const runNextCycle = () => {
    const next = cycle + 1;
    setCycle(next);
    setPassRate((p) => Number(Math.min(99.2, p + 0.9).toFixed(1)));
    setHallucination((h) => Number(Math.max(0.3, h - 0.2).toFixed(1)));
    setCandidateVer(`v2.${next + 1}-rc1`);
    setGateStatus('ready');
  };

  const promoteCandidate = () => {
    const nextProd = candidateVer.replace('-rc1', '');
    if (nextProd !== promotedVer) {
      setPrevProdVer(promotedVer);
      setPromotedVer(nextProd);
    }
    setGateStatus('promoted');
  };

  const rollbackBaseline = () => {
    setPromotedVer(prevProdVer);
    setGateStatus('rolled_back');
  };

  return (
    <section
      aria-label={zh ? 'RSI 自提升闭环' : 'RSI Self-Improvement Loop'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? 'RSI 自主迭代与评测门禁闭环'
              : 'RSI Self-Improvement & Eval Gate Loop'}
          </h1>
          <span className="pm-badge pm-badge--accent tabular-nums">
            Cycle #{cycle}
          </span>
          <span className="pm-badge pm-badge--ok tabular-nums">
            Prod {promotedVer}
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            className="pm-btn pm-btn--primary"
            onClick={runNextCycle}
            type="button"
          >
            {zh ? `↻ 执行迭代 #${cycle + 1}` : `↻ Run Cycle #${cycle + 1}`}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        <div className="pm-rsi-stages">
          {rsiStages.map((stage) => (
            <button
              aria-pressed={activeStage.id === stage.id}
              className="pm-agent-node"
              key={stage.id}
              onClick={() => setActiveStageId(stage.id)}
              type="button"
            >
              <span className="pm-dag-stage">{stage.idx}</span>
              <strong>{stage.name[locale]}</strong>
              <span className="pm-badge tabular-nums">
                {stage.metric[locale]}
              </span>
            </button>
          ))}
        </div>

        <div className="pm-panel">
          <div className="pm-card__actions">
            <strong>
              {activeStage.idx} · {activeStage.name[locale]}
            </strong>
            <span className="pm-badge pm-badge--accent">
              {activeStage.metric[locale]}
            </span>
          </div>
          <p className="pm-mail-body">{activeStage.detail[locale]}</p>
        </div>

        <div className="pm-md-table-wrap">
          <table className="pm-md-table">
            <thead>
              <tr>
                <th>{zh ? '评测维度' : 'Eval Dimension'}</th>
                <th>
                  {zh
                    ? `当前线上 (${promotedVer})`
                    : `Baseline (${promotedVer})`}
                </th>
                <th>
                  {zh
                    ? `候选版本 (${candidateVer})`
                    : `Candidate (${candidateVer})`}
                </th>
                <th>{zh ? '门禁判定' : 'Gate'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Pass@1 Accuracy</td>
                <td className="tabular-nums">{(passRate - 1.4).toFixed(1)}%</td>
                <td className="tabular-nums">{passRate.toFixed(1)}%</td>
                <td>
                  <span className="pm-badge pm-badge--ok">
                    {zh ? '通过' : 'Passed'}
                  </span>
                </td>
              </tr>
              <tr>
                <td>{zh ? '幻觉率' : 'Hallucination Rate'}</td>
                <td className="tabular-nums">
                  {(hallucination + 0.5).toFixed(1)}%
                </td>
                <td className="tabular-nums">{hallucination.toFixed(1)}%</td>
                <td>
                  <span className="pm-badge pm-badge--ok">
                    {zh ? '通过' : 'Passed'}
                  </span>
                </td>
              </tr>
              <tr>
                <td>{zh ? '安全红线拦截' : 'Safety Red-Team'}</td>
                <td className="tabular-nums">100%</td>
                <td className="tabular-nums">100%</td>
                <td>
                  <span className="pm-badge pm-badge--ok">
                    {zh ? '通过' : 'Passed'}
                  </span>
                </td>
              </tr>
              <tr>
                <td>P99 Latency</td>
                <td className="tabular-nums">24.8 ms</td>
                <td className="tabular-nums">22.1 ms</td>
                <td>
                  <span className="pm-badge pm-badge--ok">
                    {zh ? '通过' : 'Passed'}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pm-card__actions">
          <div className="pm-pill-group">
            <button
              className="pm-btn pm-btn--primary"
              onClick={promoteCandidate}
              type="button"
            >
              {zh ? `晋级 ${candidateVer} 到生产` : `Promote ${candidateVer}`}
            </button>
            <button className="pm-btn" onClick={rollbackBaseline} type="button">
              {zh ? '回滚至上一基线' : 'Rollback Baseline'}
            </button>
          </div>
          <span
            className={`pm-badge ${
              gateStatus === 'promoted'
                ? 'pm-badge--ok'
                : gateStatus === 'rolled_back'
                  ? 'pm-badge--warn'
                  : 'pm-badge--accent'
            }`}
            role="status"
          >
            {gateStatus === 'promoted'
              ? zh
                ? `已晋级生产：${promotedVer}`
                : `Promoted to Prod: ${promotedVer}`
              : gateStatus === 'rolled_back'
                ? zh
                  ? `已回滚至：${promotedVer}`
                  : `Rolled back to: ${promotedVer}`
                : zh
                  ? '候选版本待晋级'
                  : 'Candidate ready for promotion'}
          </span>
        </div>
      </div>
    </section>
  );
}
