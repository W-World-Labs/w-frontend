import { Component, Suspense, type ReactNode } from 'react';
import type { Locale } from '../lib/preferences';
import type { TelemetryStatus } from '../lib/telemetry';

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class ModuleErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export interface LazyModuleShellProps {
  locale: Locale;
  title: { 'zh-CN': string; en: string };
  capabilityUnsupported?: boolean;
  fallbackReason?: { 'zh-CN': string; en: string };
  telemetryStatus?: TelemetryStatus;
  onRetry?: () => void;
  children: ReactNode;
}

export function LazyModuleShell({
  locale,
  title,
  capabilityUnsupported = false,
  fallbackReason,
  telemetryStatus = 'active',
  onRetry,
  children,
}: LazyModuleShellProps) {
  const zh = locale === 'zh-CN';

  const statusText: Record<TelemetryStatus, { 'zh-CN': string; en: string }> = {
    active: { 'zh-CN': '遥测正常（非阻塞）', en: 'Telemetry active' },
    degraded: { 'zh-CN': '遥测已降级（不阻塞）', en: 'Telemetry degraded' },
    disabled: { 'zh-CN': '遥测已关闭', en: 'Telemetry off' },
  };

  if (capabilityUnsupported) {
    return (
      <section aria-label={title[locale]} className="pm-surface">
        <header className="pm-bar">
          <h2 className="pm-bar__title">{title[locale]}</h2>
          <span className="pm-badge pm-badge--warn">
            {zh ? '环境降级态' : 'Fallback Mode'}
          </span>
        </header>
        <div className="pm-billing-body">
          <div className="pm-panel" role="status">
            <strong>
              {zh
                ? '当前浏览器环境不支持该硬件/图形能力'
                : 'Capability unavailable in this browser'}
            </strong>
            <p className="pm-mail-body">
              {fallbackReason
                ? fallbackReason[locale]
                : zh
                  ? '已自动切换为无图形/只读降级视图，核心状态与数据导出仍可正常使用。'
                  : 'Automatically switched to a safe degraded view; core inspection and exports remain available.'}
            </p>
            {onRetry && (
              <button className="pm-btn" onClick={onRetry} type="button">
                {zh ? '重新探测能力' : 'Re-probe Capability'}
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  const loadingSkeleton = (
    <section aria-busy="true" aria-label={title[locale]} className="pm-surface">
      <header className="pm-bar">
        <h2 className="pm-bar__title">{title[locale]}</h2>
        <span className="pm-badge pm-badge--accent">
          {zh ? '按需分包加载中...' : 'Loading lazy chunk...'}
        </span>
      </header>
      <div className="pm-billing-body">
        <div aria-hidden="true" className="pm-skeleton-lines">
          <span />
          <span />
          <span />
        </div>
      </div>
    </section>
  );

  const errorFallback = (
    <section aria-label={title[locale]} className="pm-surface">
      <header className="pm-bar">
        <h2 className="pm-bar__title">{title[locale]}</h2>
        <span className="pm-badge pm-badge--warn">
          {zh ? '模块加载失败' : 'Chunk Error'}
        </span>
      </header>
      <div className="pm-billing-body">
        <p className="pm-mail-body">
          {zh
            ? '重模块分包加载异常，已隔离错误且不影响其他工作台。'
            : 'Failed to load this lazy module chunk; other workspaces remain unaffected.'}
        </p>
      </div>
    </section>
  );

  return (
    <div className="pm-lazy-wrap">
      <div className="pm-lazy-meta">
        <span
          className={`pm-badge ${
            telemetryStatus === 'active'
              ? 'pm-badge--ok'
              : telemetryStatus === 'degraded'
                ? 'pm-badge--warn'
                : ''
          }`}
        >
          {statusText[telemetryStatus][locale]}
        </span>
      </div>
      <ModuleErrorBoundary fallback={errorFallback}>
        <Suspense fallback={loadingSkeleton}>{children}</Suspense>
      </ModuleErrorBoundary>
    </div>
  );
}
