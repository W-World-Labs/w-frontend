import { lazy, useState } from 'react';
import type { Locale } from '../lib/preferences';
import { detectRuntimeCapabilities } from '../lib/telemetry';
import { LazyModuleShell } from './LazyModuleShell';

const LazyMediaSpectrum = lazy(() => import('./MediaSpectrumInner'));

export function VideoSpectrumWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [loaded, setLoaded] = useState(false);
  const caps = detectRuntimeCapabilities();

  return (
    <section
      aria-label={
        zh ? '视频墙与实时频谱工作台' : 'Video Wall & Spectrum Studio'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? '多路视频墙与频谱瀑布台' : 'Video Wall & Spectrum Studio'}
          </h1>
          <span className="pm-badge pm-badge--accent">
            {caps.reducedMotion
              ? zh
                ? '已遵循减少动效'
                : 'Reduced Motion'
              : zh
                ? '多媒体按需拆包'
                : 'Lazy Media Chunk'}
          </span>
        </div>
        <button
          className="pm-btn pm-btn--primary"
          onClick={() => setLoaded(true)}
          type="button"
        >
          {loaded
            ? zh
              ? '视频墙与频谱已加载'
              : 'Video & Spectrum Loaded'
            : zh
              ? '按需加载视频墙与频谱'
              : 'Load Video Wall & Spectrum'}
        </button>
      </header>

      <div className="pm-billing-body">
        {loaded ? (
          <LazyModuleShell
            locale={locale}
            title={{
              'zh-CN': '多路视频墙与声谱分析',
              en: 'Video Wall & Spectrum',
            }}
          >
            <LazyMediaSpectrum locale={locale} />
          </LazyModuleShell>
        ) : (
          <div className="pm-panel">
            <strong>
              {zh
                ? '1/4/9/16 路视频墙与声谱瀑布按需加载'
                : '1/4/9/16 Video Wall & Spectrum Loaded On Demand'}
            </strong>
            <p className="pm-mail-body">
              {zh
                ? '点击右上角按钮动态加载视频墙分屏切换、AI 检测框叠加、事件录像时间轴与频谱增益控制。'
                : 'Click the button above to dynamically load multi-camera layouts, AI bounding boxes, event timelines, and spectrum controls.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
