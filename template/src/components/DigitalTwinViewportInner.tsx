import { useState } from 'react';
import type { Locale } from '../lib/preferences';
import { computeCadDerivedMetrics } from '../lib/spatial-media';

type CameraPreset = 'overview' | 'rack' | 'cooling';

const tourSteps = [
  {
    id: 't1',
    camera: 'overview' as CameraPreset,
    title: { 'zh-CN': '01 全景机房数字孪生', en: '01 Full Facility Twin' },
  },
  {
    id: 't2',
    camera: 'rack' as CameraPreset,
    title: { 'zh-CN': '02 高密 GPU 机柜剖面', en: '02 High-Density GPU Rack' },
  },
  {
    id: 't3',
    camera: 'cooling' as CameraPreset,
    title: {
      'zh-CN': '03 液冷环路与传感器点云',
      en: '03 Liquid Loop & Point Cloud',
    },
  },
];

export default function DigitalTwinViewportInner({
  locale,
}: {
  locale: Locale;
}) {
  const zh = locale === 'zh-CN';
  const [camera, setCamera] = useState<CameraPreset>('overview');
  const [cutaway, setCutaway] = useState<boolean>(false);
  const [showAttribution, setShowAttribution] = useState<boolean>(false);
  const [lengthMm, setLengthMm] = useState<number>(120);
  const [widthMm, setWidthMm] = useState<number>(80);
  const [wallMm, setWallMm] = useState<number>(3);
  const [infillPct, setInfillPct] = useState<number>(35);
  const [exportNote, setExportNote] = useState<string | null>(null);

  const cad = computeCadDerivedMetrics({
    lengthMm,
    widthMm,
    wallMm,
    infillPct,
  });

  return (
    <div className="pm-eval-cols">
      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>{zh ? '3D 视口与剖视控制' : '3D Viewport & Cutaway'}</strong>
          <div className="pm-pill-group">
            {(
              [
                { id: 'overview', label: zh ? '全景' : 'Overview' },
                { id: 'rack', label: zh ? '机柜' : 'Rack' },
                { id: 'cooling', label: zh ? '液冷' : 'Cooling' },
              ] as const
            ).map((preset) => (
              <button
                aria-pressed={camera === preset.id}
                className="pm-pill"
                key={preset.id}
                onClick={() => setCamera(preset.id)}
                type="button"
              >
                {preset.label}
              </button>
            ))}
            <button
              aria-pressed={cutaway}
              className="pm-pill"
              onClick={() => setCutaway((c) => !c)}
              type="button"
            >
              {zh ? '剖视 Cutaway' : 'Cutaway'}
            </button>
          </div>
        </div>

        <svg
          aria-label={zh ? '3D 数字孪生线框视口' : '3D digital twin wireframe'}
          className="pm-map-canvas"
          role="img"
          viewBox="0 0 420 170"
        >
          <polygon
            className="pm-twin-wire"
            points={
              camera === 'rack'
                ? '130,30 290,30 310,140 110,140'
                : camera === 'cooling'
                  ? '90,50 330,50 350,120 70,120'
                  : '110,45 260,25 320,85 170,145'
            }
          />
          {cutaway && (
            <line className="pm-twin-cut" x1="80" x2="340" y1="85" y2="85" />
          )}
          <circle
            className="pm-map-pin pm-map-pin--active"
            cx="210"
            cy="85"
            r="5"
          />
        </svg>

        <div className="pm-pill-group">
          {tourSteps.map((step) => (
            <button
              aria-pressed={camera === step.camera}
              className="pm-btn"
              key={step.id}
              onClick={() => setCamera(step.camera)}
              type="button"
            >
              {step.title[locale]}
            </button>
          ))}
          <button
            aria-expanded={showAttribution}
            className="pm-btn"
            onClick={() => setShowAttribution((v) => !v)}
            type="button"
          >
            {zh ? '资产版权归属' : 'Attribution'}
          </button>
        </div>

        {showAttribution && (
          <div className="pm-card">
            <span className="pm-dag-stage">
              {zh
                ? '合成几何网格 · CC0 1.0 示例资产 · 点云 128,400 pts (synthetic.example.invalid)'
                : 'Synthetic mesh · CC0 1.0 demo asset · 128,400 pts (synthetic.example.invalid)'}
            </span>
          </div>
        )}
      </div>

      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>
            {zh ? '参数化 CAD 与点云检视导出' : 'Parametric CAD & Mesh Export'}
          </strong>
          <span className="pm-badge pm-badge--accent tabular-nums">
            {cad.volumeCm3} cm³ · {cad.massGrams} g · {cad.printMinutes} min
          </span>
        </div>

        <label className="pm-card__actions tabular-nums">
          <span>
            {zh ? '长度 Length' : 'Length'}: {lengthMm} mm
          </span>
          <input
            aria-label={zh ? '长度毫米' : 'Length mm'}
            max={240}
            min={40}
            onChange={(e) => setLengthMm(Number(e.target.value))}
            type="range"
            value={lengthMm}
          />
        </label>
        <label className="pm-card__actions tabular-nums">
          <span>
            {zh ? '宽度 Width' : 'Width'}: {widthMm} mm
          </span>
          <input
            aria-label={zh ? '宽度毫米' : 'Width mm'}
            max={180}
            min={30}
            onChange={(e) => setWidthMm(Number(e.target.value))}
            type="range"
            value={widthMm}
          />
        </label>
        <label className="pm-card__actions tabular-nums">
          <span>
            {zh ? '壁厚 Wall' : 'Wall'}: {wallMm} mm / {zh ? '填充' : 'Infill'}{' '}
            {infillPct}%
          </span>
          <input
            aria-label={zh ? '填充百分比' : 'Infill percent'}
            max={100}
            min={10}
            onChange={(e) => setInfillPct(Number(e.target.value))}
            type="range"
            value={infillPct}
          />
        </label>
        <div className="pm-pill-group">
          <button
            className="pm-btn"
            onClick={() => setWallMm((w) => (w >= 6 ? 2 : w + 1))}
            type="button"
          >
            {zh ? '切换壁厚 (+1mm)' : 'Cycle Wall (+1mm)'}
          </button>
          <button
            className="pm-btn pm-btn--primary"
            onClick={() => {
              const objContent = [
                '# W-Frontend Synthetic Parametric Mesh (OBJ)',
                `# Dimensions: ${lengthMm}x${widthMm}x24 mm, wall ${wallMm} mm, infill ${infillPct}%`,
                'v 0 0 0',
                `v ${lengthMm} 0 0`,
                `v ${lengthMm} ${widthMm} 0`,
                `v 0 ${widthMm} 0`,
                'v 0 0 24',
                `v ${lengthMm} 0 24`,
                `v ${lengthMm} ${widthMm} 24`,
                `v 0 ${widthMm} 24`,
                'f 1 2 3 4',
                'f 5 6 7 8',
              ].join('\n');
              const filename = `synthetic-mesh-${lengthMm}x${widthMm}.obj`;
              if (
                typeof document !== 'undefined' &&
                typeof URL !== 'undefined'
              ) {
                const blob = new Blob([objContent], {
                  type: 'text/plain;charset=utf-8',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                a.click();
                URL.revokeObjectURL(url);
              }
              setExportNote(
                zh
                  ? `已导出 ${filename} (${cad.volumeCm3} cm³)`
                  : `Exported ${filename} (${cad.volumeCm3} cm³)`,
              );
            }}
            type="button"
          >
            {zh ? '导出 OBJ 网格' : 'Export OBJ Mesh'}
          </button>
        </div>
        {exportNote && (
          <span className="pm-badge pm-badge--ok" role="status">
            {exportNote}
          </span>
        )}
      </div>
    </div>
  );
}
