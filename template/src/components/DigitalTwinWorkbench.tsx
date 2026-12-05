import { lazy, useState } from 'react';
import type { Locale } from '../lib/preferences';
import { detectRuntimeCapabilities } from '../lib/telemetry';
import { LazyModuleShell } from './LazyModuleShell';

const LazyDigitalTwinViewport = lazy(
  () => import('./DigitalTwinViewportInner'),
);

const equipmentAlerts = [
  {
    id: 'eq-1',
    asset: 'rack-gpu-02.ap.example.invalid',
    modalities: 'Thermal + Acoustic + Telemetry',
    confidence: '96.4%',
    note: {
      'zh-CN': '冷板温差 +6.2°C 与泵频微振同步触发异常融合告警',
      en: 'Cold-plate +6.2°C delta correlated with pump acoustic shift',
    },
  },
  {
    id: 'eq-2',
    asset: 'pdu-east-04.eu.example.invalid',
    modalities: 'Current + Voltage Wave',
    confidence: '91.0%',
    note: {
      'zh-CN': 'B 相谐波轻度抬升，已生成巡检证据卡',
      en: 'Minor Phase-B harmonic drift logged to inspection card',
    },
  },
];

export function DigitalTwinWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [loaded, setLoaded] = useState(false);
  const [simulateNoWebGl, setSimulateNoWebGl] = useState(false);
  const caps = detectRuntimeCapabilities();
  const webglUnavailable = !caps.webgl || simulateNoWebGl;

  return (
    <section
      aria-label={
        zh ? '3D 数字孪生与参数化 CAD 工作台' : '3D Digital Twin & CAD'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? '3D 数字孪生、CAD 与点云台' : '3D Digital Twin, CAD & Mesh'}
          </h1>
          <span
            className={`pm-badge ${webglUnavailable ? 'pm-badge--warn' : 'pm-badge--ok'}`}
          >
            {webglUnavailable
              ? zh
                ? '无 WebGL · 降级态'
                : 'No WebGL · Fallback'
              : 'WebGL Ready'}
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            aria-pressed={simulateNoWebGl}
            className="pm-pill"
            onClick={() => setSimulateNoWebGl((v) => !v)}
            type="button"
          >
            {zh ? '模拟无 WebGL 降级' : 'Simulate No-WebGL'}
          </button>
          <button
            className="pm-btn pm-btn--primary"
            onClick={() => setLoaded(true)}
            type="button"
          >
            {loaded
              ? zh
                ? '3D 视口已加载'
                : '3D Viewport Loaded'
              : zh
                ? '按需加载 3D / CAD 引擎'
                : 'Load 3D / CAD Engine'}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        {loaded ? (
          <LazyModuleShell
            capabilityUnsupported={webglUnavailable}
            fallbackReason={{
              'zh-CN':
                '当前环境无可用 WebGL 上下文，已自动降级为 2D 设备目录与多模态异常证据视图。',
              en: 'WebGL context unavailable; automatically degraded to 2D equipment catalog and anomaly evidence cards.',
            }}
            locale={locale}
            onRetry={() => setSimulateNoWebGl(false)}
            title={{ 'zh-CN': '3D 数字孪生与 CAD 视口', en: '3D Twin & CAD' }}
          >
            <LazyDigitalTwinViewport locale={locale} />
          </LazyModuleShell>
        ) : (
          <div className="pm-panel">
            <strong>
              {zh
                ? '3D 引擎与点云检视按需拆包加载'
                : '3D Engine & Point Cloud Code-Split On Demand'}
            </strong>
            <p className="pm-mail-body">
              {zh
                ? '未点击前不加载 3D/CAD 模块；支持随时切换「模拟无 WebGL 降级」验证降级体验。'
                : 'Zero upfront bundle cost before activation; toggle "Simulate No-WebGL" anytime to verify graceful fallback.'}
            </p>
          </div>
        )}

        <div className="pm-plan-grid">
          {equipmentAlerts.map((item) => (
            <article className="pm-card" key={item.id}>
              <div className="pm-card__actions">
                <strong className="pm-mono-truncate">{item.asset}</strong>
                <span className="pm-badge pm-badge--warn tabular-nums">
                  {item.confidence}
                </span>
              </div>
              <span className="pm-dag-stage">{item.modalities}</span>
              <p className="pm-mail-body">{item.note[locale]}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
