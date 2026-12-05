import { useEffect, useState } from 'react';
import type { Locale } from '../lib/preferences';
import {
  projectLatLonToViewport,
  shouldAutoAdvance,
  validateGeoJsonFeatureCollection,
} from '../lib/spatial-media';

type LayerId = 'infra' | 'weather' | 'alerts';

interface MapFeatureItem {
  id: string;
  layer: LayerId;
  name: string;
  lat: number;
  lon: number;
  minStep: number;
  lonDriftPerStep?: number;
  summary: { 'zh-CN': string; en: string };
}

const mapFeatures: MapFeatureItem[] = [
  {
    id: 'f-ap',
    layer: 'infra',
    name: 'pop-ap-01.example.invalid',
    lat: 31.23,
    lon: 121.47,
    minStep: 0,
    summary: { 'zh-CN': '亚太边缘枢纽 · 健康', en: 'APAC Edge Hub · Healthy' },
  },
  {
    id: 'f-eu',
    layer: 'infra',
    name: 'pop-eu-02.example.invalid',
    lat: 50.11,
    lon: 8.68,
    minStep: 0,
    summary: { 'zh-CN': '欧洲骨干节点 · 健康', en: 'EU Core Node · Healthy' },
  },
  {
    id: 'f-wx',
    layer: 'weather',
    name: 'storm-cell-04.example.invalid',
    lat: 22.3,
    lon: 108.2,
    minStep: 1,
    lonDriftPerStep: 3.5,
    summary: {
      'zh-CN': '对流气象带 · 东移预警',
      en: 'Convective Band · Moving East',
    },
  },
  {
    id: 'f-al',
    layer: 'alerts',
    name: 'cable-cut-09.example.invalid',
    lat: 37.77,
    lon: -122.41,
    minStep: 2,
    summary: {
      'zh-CN': '跨洋链路抖动 · 自动绕行',
      en: 'Trans-Pacific Jitter · Rerouted',
    },
  },
];

const DEFAULT_GEOJSON = JSON.stringify(
  {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { host: 'pop-ap-01.example.invalid' },
        geometry: { type: 'Point', coordinates: [121.47, 31.23] },
      },
      {
        type: 'Feature',
        properties: { host: 'pop-eu-02.example.invalid' },
        geometry: { type: 'Point', coordinates: [8.68, 50.11] },
      },
    ],
  },
  null,
  2,
);

const timelineSteps = ['T-03:00', 'T-02:00', 'T-01:00', 'T-00:00 (Live)'];

export default function SpatialMapCanvasInner({
  locale,
  reducedMotion,
}: {
  locale: Locale;
  reducedMotion: boolean;
}) {
  const zh = locale === 'zh-CN';
  const [layers, setLayers] = useState<Record<LayerId, boolean>>({
    infra: true,
    weather: true,
    alerts: true,
  });
  const [selectedId, setSelectedId] = useState<string>(mapFeatures[0].id);
  const [stepIdx, setStepIdx] = useState<number>(3);
  const [playing, setPlaying] = useState<boolean>(false);
  const [geoJsonText, setGeoJsonText] = useState<string>(DEFAULT_GEOJSON);

  const visibleFeatures = mapFeatures
    .filter((f) => layers[f.layer] && stepIdx >= f.minStep)
    .map((f) => ({
      ...f,
      lon: f.lon + (f.lonDriftPerStep ?? 0) * (stepIdx - f.minStep),
    }));
  const selectedFeature =
    visibleFeatures.find((f) => f.id === selectedId) ?? visibleFeatures[0];
  const geoValidation = validateGeoJsonFeatureCollection(geoJsonText);
  const autoPlayActive = shouldAutoAdvance(playing, reducedMotion);

  useEffect(() => {
    if (!autoPlayActive) return;
    const timer = window.setInterval(() => {
      setStepIdx((i) => (i + 1) % timelineSteps.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [autoPlayActive]);

  const toggleLayer = (id: LayerId) => {
    setLayers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="pm-eval-cols">
      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>{zh ? '矢量地图与图层控制' : 'Vector Map & Layers'}</strong>
          <div className="pm-pill-group">
            {(
              [
                { id: 'infra', label: zh ? '基础设施' : 'Infra' },
                { id: 'weather', label: zh ? '气象' : 'Weather' },
                { id: 'alerts', label: zh ? '告警' : 'Alerts' },
              ] as const
            ).map((l) => (
              <button
                aria-pressed={layers[l.id]}
                className="pm-pill"
                key={l.id}
                onClick={() => toggleLayer(l.id)}
                type="button"
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <svg
          aria-label={
            zh ? '合成矢量态势地图' : 'Synthetic vector situation map'
          }
          className="pm-map-canvas"
          role="img"
          viewBox="0 0 420 180"
        >
          <line className="pm-map-grid" x1="0" x2="420" y1="90" y2="90" />
          <line className="pm-map-grid" x1="210" x2="210" y1="0" y2="180" />
          {visibleFeatures.map((feat) => {
            const pt = projectLatLonToViewport(feat.lat, feat.lon, 420, 180);
            const active = selectedFeature?.id === feat.id;
            return (
              <g key={feat.id}>
                <circle
                  className={
                    active ? 'pm-map-pin pm-map-pin--active' : 'pm-map-pin'
                  }
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 7 : 5}
                />
              </g>
            );
          })}
        </svg>

        <div className="pm-pill-group">
          {visibleFeatures.map((feat) => (
            <button
              aria-pressed={selectedFeature?.id === feat.id}
              className="pm-pill"
              key={feat.id}
              onClick={() => setSelectedId(feat.id)}
              type="button"
            >
              {feat.name}
            </button>
          ))}
        </div>

        {selectedFeature && (
          <div className="pm-card">
            <strong>{selectedFeature.name}</strong>
            <div className="pm-dag-stage tabular-nums">
              {selectedFeature.lat.toFixed(2)}, {selectedFeature.lon.toFixed(2)}{' '}
              · {selectedFeature.summary[locale]}
            </div>
          </div>
        )}

        <div className="pm-card__actions">
          <span className="pm-badge tabular-nums">
            {zh ? '时间轴' : 'Timeline'}: {timelineSteps[stepIdx]}
          </span>
          <div className="pm-pill-group">
            <button
              className="pm-btn"
              onClick={() => setStepIdx((i) => (i + 1) % timelineSteps.length)}
              type="button"
            >
              {zh ? '步进下一帧' : 'Step Frame'}
            </button>
            <button
              aria-pressed={autoPlayActive}
              className="pm-btn pm-btn--primary"
              disabled={reducedMotion}
              onClick={() => setPlaying((p) => !p)}
              type="button"
            >
              {reducedMotion
                ? zh
                  ? '已遵循减少动效（仅手动步进）'
                  : 'Reduced Motion (Manual Step)'
                : autoPlayActive
                  ? zh
                    ? '暂停回放'
                    : 'Pause'
                  : zh
                    ? '自动回放'
                    : 'Play'}
            </button>
          </div>
        </div>
      </div>

      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>
            {zh ? '协作 GeoJSON 编辑器' : 'Collaborative GeoJSON'}
          </strong>
          <span
            className={`pm-badge tabular-nums ${geoValidation.ok ? 'pm-badge--ok' : 'pm-badge--warn'}`}
          >
            {geoValidation.ok
              ? `${geoValidation.featureCount} ${zh ? '个要素有效' : 'valid features'}`
              : geoValidation.error}
          </span>
        </div>
        <textarea
          aria-label={zh ? 'GeoJSON 编辑框' : 'GeoJSON editor'}
          className="pm-input"
          onChange={(e) => setGeoJsonText(e.target.value)}
          rows={9}
          value={geoJsonText}
        />
        <div className="pm-pill-group">
          <button
            className="pm-btn"
            onClick={() => setGeoJsonText(DEFAULT_GEOJSON)}
            type="button"
          >
            {zh ? '重置示例 GeoJSON' : 'Reset Sample GeoJSON'}
          </button>
        </div>
      </div>
    </div>
  );
}
