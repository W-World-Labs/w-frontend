import { useState } from 'react';
import type { Locale } from '../lib/preferences';
import { computeSpectrumBins } from '../lib/spatial-media';

type GridCount = 1 | 4 | 9 | 16;

const timelineEvents = [
  {
    id: 'ev-1',
    cameraIndex: 0,
    time: '14:12:04',
    label: 'CAM-01 · Person Detected (0.94)',
  },
  {
    id: 'ev-2',
    cameraIndex: 2,
    time: '14:18:39',
    label: 'CAM-03 · Rack Door Open (0.98)',
  },
  {
    id: 'ev-3',
    cameraIndex: 6,
    time: '14:25:11',
    label: 'CAM-07 · Thermal Spike +8°C',
  },
];

export default function MediaSpectrumInner({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [gridCount, setGridCount] = useState<GridCount>(4);
  const [showAiBoxes, setShowAiBoxes] = useState<boolean>(true);
  const [activeEventId, setActiveEventId] = useState<string>(
    timelineEvents[0].id,
  );
  const [centerFreqMhz, setCenterFreqMhz] = useState<number>(433.9);
  const [gainDb, setGainDb] = useState<number>(4);

  const activeEvent =
    timelineEvents.find((ev) => ev.id === activeEventId) ?? timelineEvents[0];
  const bins = computeSpectrumBins(centerFreqMhz, gainDb, 16);
  const cols = Math.sqrt(gridCount);

  const selectTimelineEvent = (ev: (typeof timelineEvents)[number]) => {
    setActiveEventId(ev.id);
    if (ev.cameraIndex >= gridCount) {
      setGridCount(ev.cameraIndex < 9 ? 9 : 16);
    }
  };

  return (
    <div className="pm-eval-cols">
      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>
            {zh ? '多路视频墙与事件时间轴' : 'Multi-Cam Video Wall'}
          </strong>
          <div className="pm-pill-group">
            {([1, 4, 9, 16] as const).map((cnt) => (
              <button
                aria-pressed={gridCount === cnt}
                className="pm-pill tabular-nums"
                key={cnt}
                onClick={() => setGridCount(cnt)}
                type="button"
              >
                {cnt}x
              </button>
            ))}
            <button
              aria-pressed={showAiBoxes}
              className="pm-pill"
              onClick={() => setShowAiBoxes((v) => !v)}
              type="button"
            >
              {zh ? 'AI 检测框' : 'AI Boxes'}
            </button>
          </div>
        </div>

        <div
          className="pm-video-wall"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: gridCount }, (_, i) => {
            const isEventCam = i === activeEvent.cameraIndex;
            return (
              <div
                className={`pm-video-tile ${isEventCam ? 'pm-video-tile--active' : ''}`}
                key={i}
              >
                <span className="pm-dag-stage tabular-nums">
                  CAM-{String(i + 1).padStart(2, '0')}
                  {isEventCam ? ` · ${activeEvent.time}` : ''}
                </span>
                {showAiBoxes && (isEventCam || i % 2 === 0) && (
                  <span className="pm-ai-bbox tabular-nums">
                    {isEventCam ? 'event' : 'obj 0.94'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="pm-pill-group">
          {timelineEvents.map((ev) => (
            <button
              aria-pressed={activeEventId === ev.id}
              className="pm-pill tabular-nums"
              key={ev.id}
              onClick={() => selectTimelineEvent(ev)}
              type="button"
            >
              {ev.time} · {ev.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>
            {zh ? '声谱图 / 无线电瀑布与增益控制' : 'Spectrum & Waterfall'}
          </strong>
          <span className="pm-badge pm-badge--accent tabular-nums">
            {centerFreqMhz.toFixed(1)} MHz ·{' '}
            {gainDb >= 0 ? `+${gainDb}` : gainDb} dB
          </span>
        </div>

        <div className="pm-spectrum-bars" role="img" aria-label="Spectrum bins">
          {bins.map((val, idx) => (
            <div
              className="pm-spectrum-bar"
              key={idx}
              style={{ height: `${val}%` }}
            />
          ))}
        </div>

        <label className="pm-card__actions tabular-nums">
          <span>
            {zh ? '中心频段' : 'Center Freq'}: {centerFreqMhz.toFixed(1)} MHz
          </span>
          <input
            aria-label={zh ? '中心频段' : 'Center frequency MHz'}
            max={915}
            min={144}
            onChange={(e) => setCenterFreqMhz(Number(e.target.value))}
            step={0.5}
            type="range"
            value={centerFreqMhz}
          />
        </label>
        <label className="pm-card__actions tabular-nums">
          <span>
            {zh ? '前置增益' : 'Preamp Gain'}: {gainDb} dB
          </span>
          <input
            aria-label={zh ? '前置增益' : 'Preamp gain dB'}
            max={20}
            min={-20}
            onChange={(e) => setGainDb(Number(e.target.value))}
            type="range"
            value={gainDb}
          />
        </label>
      </div>
    </div>
  );
}
