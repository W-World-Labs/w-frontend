import { lazy, useState } from 'react';
import type { Locale } from '../lib/preferences';
import { detectRuntimeCapabilities } from '../lib/telemetry';
import { LazyModuleShell } from './LazyModuleShell';

const LazySpatialMapCanvas = lazy(() => import('./SpatialMapCanvasInner'));

const intelFeed = [
  {
    id: 'int-1',
    time: '15:10 UTC',
    lang: 'JA → ZH/EN',
    original: '太平洋幹線リンクで遅延上昇を検知、予備経路へ自動切替済み。',
    translated: {
      'zh-CN': '检测到跨太平洋干线延迟升高，已自动切至备用路由。',
      en: 'Elevated latency detected on trans-Pacific trunk; rerouted automatically.',
    },
  },
  {
    id: 'int-2',
    time: '15:18 UTC',
    lang: 'DE → ZH/EN',
    original: 'Knoten pop-eu-02.example.invalid meldet normalen Betrieb.',
    translated: {
      'zh-CN': '节点 pop-eu-02.example.invalid 报告运行状态正常。',
      en: 'Node pop-eu-02.example.invalid reports nominal operations.',
    },
  },
];

export function SpatialIntelWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [mapLoaded, setMapLoaded] = useState(false);
  const [reducedOverride, setReducedOverride] = useState(false);
  const caps = detectRuntimeCapabilities();
  const reducedMotion = caps.reducedMotion || reducedOverride;

  return (
    <section
      aria-label={
        zh ? '空间地理与态势情报终端' : 'Spatial Map & Intel Terminal'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? '空间地理与态势情报终端' : 'Spatial Map & Intel Terminal'}
          </h1>
          <span className="pm-badge pm-badge--accent">
            {zh ? '地图引擎动态拆包' : 'Lazy Map Chunk'}
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            aria-pressed={reducedOverride}
            className="pm-pill"
            onClick={() => setReducedOverride((v) => !v)}
            type="button"
          >
            {zh ? '模拟减少动效' : 'Simulate Reduced Motion'}
          </button>
          <button
            className="pm-btn pm-btn--primary"
            onClick={() => setMapLoaded(true)}
            type="button"
          >
            {mapLoaded
              ? zh
                ? '地图引擎已加载'
                : 'Map Engine Loaded'
              : zh
                ? '按需加载地图与 GeoJSON'
                : 'Load Map & GeoJSON'}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        {mapLoaded ? (
          <LazyModuleShell
            locale={locale}
            title={{
              'zh-CN': '矢量地图与 GeoJSON 编辑器',
              en: 'Vector Map & GeoJSON',
            }}
          >
            <LazySpatialMapCanvas
              locale={locale}
              reducedMotion={reducedMotion}
            />
          </LazyModuleShell>
        ) : (
          <div className="pm-panel">
            <strong>
              {zh
                ? '矢量地图与 GeoJSON 编辑器按需加载'
                : 'Vector Map & GeoJSON Loaded On Demand'}
            </strong>
            <p className="pm-mail-body">
              {zh
                ? '点击右上角按钮触发动态 import() 加载地图引擎、时间轴回放与 GeoJSON 校验器。'
                : 'Click the action above to dynamically import() the vector map engine, timeline scrubber, and GeoJSON validator.'}
            </p>
          </div>
        )}

        <div className="pm-panel">
          <strong>
            {zh
              ? '多语种情报流（原文 / 译文双栏对照）'
              : 'Multilingual Intelligence Feed (Source / Translation)'}
          </strong>
          <div className="pm-chunk-list">
            {intelFeed.map((item) => (
              <div className="pm-eval-cols pm-card" key={item.id}>
                <div>
                  <span className="pm-badge tabular-nums">
                    {item.time} · {item.lang}
                  </span>
                  <p className="pm-mail-body">{item.original}</p>
                </div>
                <div>
                  <span className="pm-badge pm-badge--ok">
                    {zh ? '译文' : 'Translated'}
                  </span>
                  <p className="pm-mail-body">{item.translated[locale]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
