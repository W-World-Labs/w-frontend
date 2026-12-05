import { useState } from 'react';
import { computeEquityCurveMetrics } from '../lib/domain-workbenches';
import type { Locale } from '../lib/preferences';

type VerticalTab = 'smb' | 'quant' | 'duty';

const factorSeries: Record<'momentum' | 'value' | 'lowvol', number[]> = {
  momentum: [100, 104.2, 101.8, 108.5, 114.9, 118.4, 124.2],
  value: [100, 101.5, 103.1, 102.4, 106.8, 109.2, 112.6],
  lowvol: [100, 101.1, 101.9, 103.0, 104.4, 105.6, 107.1],
};

export function VerticalIndustryWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [tab, setTab] = useState<VerticalTab>('smb');
  const [factor, setFactor] = useState<'momentum' | 'value' | 'lowvol'>(
    'momentum',
  );
  const [invoiceSent, setInvoiceSent] = useState<boolean>(false);
  const [externalReadOnly, setExternalReadOnly] = useState<boolean>(false);
  const [ticketDone, setTicketDone] = useState<boolean>(false);

  const nav = factorSeries[factor];
  const metrics = computeEquityCurveMetrics(nav);

  return (
    <section
      aria-label={zh ? '垂直行业工作台样板' : 'Vertical Industry Workbenches'}
      className="pm-workbench"
    >
      <header className="pm-workbench__head">
        <div>
          <h2 className="pm-workbench__title">
            {zh
              ? '垂直行业工作台：经营财务、量化回测与值班白板'
              : 'Vertical Workbenches: SMB Ops, Quant & Duty Board'}
          </h2>
          <p className="pm-workbench__sub">
            {zh
              ? 'CRM/开票现金流 · 因子净值回撤 · 多角色值班与受限外部查看门户'
              : 'CRM/Cashflow · Factor Backtest · Duty Whiteboard & Restricted External Portal'}
          </p>
        </div>
        <div className="pm-pill-group">
          {(
            [
              ['smb', zh ? '单人/小微经营' : 'SMB Ops'],
              ['quant', zh ? '量化回测终端' : 'Quant Backtest'],
              ['duty', zh ? '值班白板与外部视角' : 'Duty & Portal'],
            ] as const
          ).map(([id, label]) => (
            <button
              aria-pressed={tab === id}
              className="pm-pill"
              key={id}
              onClick={() => setTab(id)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {tab === 'smb' && (
        <div className="pm-eval-cols">
          <div className="pm-panel">
            <strong>
              {zh
                ? 'CRM 合同与开票执行'
                : 'CRM Contracts & Invoicing (Synthetic)'}
            </strong>
            <div className="pm-card">
              <strong>Acme Synthetic Ltd · INV-2026-091</strong>
              <span className="pm-dag-stage tabular-nums">
                $14,800 · {zh ? '账期 Net-15' : 'Net-15'} ·
                billing@example.invalid
              </span>
              <button
                className="pm-btn pm-btn--primary"
                onClick={() => setInvoiceSent(true)}
                type="button"
              >
                {invoiceSent
                  ? zh
                    ? '✓ 已生成合成账单凭证'
                    : '✓ Synthetic Invoice Issued'
                  : zh
                    ? '开具账单'
                    : 'Issue Invoice'}
              </button>
            </div>
          </div>

          <div className="pm-panel">
            <strong>
              {zh ? '未来 6 个月现金流预测' : '6-Month Cashflow Forecast'}
            </strong>
            <div className="pm-kpi-strip">
              <div className="pm-kpi-card">
                <span className="pm-kpi-card__label">MRR</span>
                <strong className="pm-kpi-card__val tabular-nums">
                  $28,400
                </strong>
              </div>
              <div className="pm-kpi-card">
                <span className="pm-kpi-card__label">
                  {zh ? '预计净现金流' : 'Net Cashflow'}
                </span>
                <strong className="pm-kpi-card__val tabular-nums">
                  +$19,120
                </strong>
              </div>
              <div className="pm-kpi-card">
                <span className="pm-kpi-card__label">Runway</span>
                <strong className="pm-kpi-card__val tabular-nums">24 mo</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'quant' && (
        <div className="pm-panel">
          <div className="pm-card__actions">
            <strong>
              {zh
                ? '量化因子净值与最大回撤回测'
                : 'Factor NAV & Drawdown Backtest'}
            </strong>
            <div className="pm-pill-group">
              {(['momentum', 'value', 'lowvol'] as const).map((f) => (
                <button
                  aria-pressed={factor === f}
                  className="pm-pill"
                  key={f}
                  onClick={() => setFactor(f)}
                  type="button"
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="pm-kpi-strip">
            <div className="pm-kpi-card">
              <span className="pm-kpi-card__label">
                {zh ? '累计收益' : 'Total Return'}
              </span>
              <strong className="pm-kpi-card__val tabular-nums">
                +{metrics.totalReturnPct}%
              </strong>
            </div>
            <div className="pm-kpi-card">
              <span className="pm-kpi-card__label">
                {zh ? '最大回撤' : 'Max Drawdown'}
              </span>
              <strong className="pm-kpi-card__val tabular-nums">
                -{metrics.maxDrawdownPct}%
              </strong>
            </div>
            <div className="pm-kpi-card">
              <span className="pm-kpi-card__label">Sharpe</span>
              <strong className="pm-kpi-card__val tabular-nums">
                {metrics.sharpeApprox}
              </strong>
            </div>
          </div>

          <div className="pm-spectrum-bars" role="img" aria-label="NAV bars">
            {nav.map((val, idx) => (
              <div
                className="pm-spectrum-bar"
                key={idx}
                style={{
                  height: `${Math.max(18, Math.round((val - 95) * 3))}%`,
                }}
                title={`M${idx + 1}: ${val}`}
              />
            ))}
          </div>
        </div>
      )}

      {tab === 'duty' && (
        <div className="pm-panel">
          <div className="pm-card__actions">
            <strong>
              {zh
                ? '多角色值班白板与工单执行'
                : 'Multi-Role Duty Whiteboard & Case Timeline'}
            </strong>
            <button
              aria-pressed={externalReadOnly}
              className="pm-pill"
              onClick={() => setExternalReadOnly((v) => !v)}
              type="button"
            >
              {externalReadOnly
                ? zh
                  ? '受限外部只读视图 (脱敏)'
                  : 'External Read-Only (Redacted)'
                : zh
                  ? '切换为受限外部查看门户'
                  : 'Preview External Portal'}
            </button>
          </div>
          <div className="pm-card">
            <strong>
              {externalReadOnly
                ? zh
                  ? '案件 #CASE-084 · [内部人员已脱敏]'
                  : 'Case #CASE-084 · [Staff Redacted]'
                : zh
                  ? '案件 #CASE-084 · 值班席位 Ops-A / Dispatch-B'
                  : 'Case #CASE-084 · Shift Ops-A / Dispatch-B'}
            </strong>
            <p className="pm-dag-stage tabular-nums">
              08:00 Intake → 08:25 Triage → 08:50 Dispatch
            </p>
            {!externalReadOnly && (
              <button
                className="pm-btn pm-btn--primary"
                onClick={() => setTicketDone((v) => !v)}
                type="button"
              >
                {ticketDone
                  ? zh
                    ? '✓ 工单已闭环'
                    : '✓ Work Order Closed'
                  : zh
                    ? '标记工单完成'
                    : 'Complete Work Order'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
