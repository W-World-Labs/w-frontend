import { useState } from 'react';
import { buildSparklinePoints } from '../lib/ops-workbench';
import type { Locale } from '../lib/preferences';

type TimeWindow = '24h' | '7d';
type SensorKey = 'gpu' | 'cpu' | 'disk' | 'net';

interface FleetNode {
  id: string;
  host: string;
  role: string;
  status: 'online' | 'degraded' | 'offline';
  gpuTempC: number;
  gpuUtilPct: number;
  cpuPct: number;
  diskPct: number;
  netMbps: number;
  agentVersion: string;
  series: Record<TimeWindow, Record<SensorKey, number[]>>;
}

interface AlertRule {
  id: string;
  name: { 'zh-CN': string; en: string };
  threshold: string;
  severity: 'warn' | 'accent';
  silenced: boolean;
}

const initialNodes: FleetNode[] = [
  {
    id: 'n1',
    host: 'gpu-a100-01.ap.example.invalid',
    role: '8x A100 · Train',
    status: 'online',
    gpuTempC: 64,
    gpuUtilPct: 82,
    cpuPct: 48,
    diskPct: 61,
    netMbps: 4210,
    agentVersion: 'v2.14.0',
    series: {
      '24h': {
        gpu: [68, 72, 75, 79, 84, 80, 78, 82],
        cpu: [41, 44, 46, 52, 50, 47, 45, 48],
        disk: [58, 58, 59, 59, 60, 60, 61, 61],
        net: [3100, 3450, 3890, 4120, 4380, 4010, 4150, 4210],
      },
      '7d': {
        gpu: [62, 70, 74, 81, 86, 79, 82],
        cpu: [38, 42, 45, 49, 53, 46, 48],
        disk: [52, 54, 55, 57, 58, 60, 61],
        net: [2800, 3200, 3600, 4000, 4450, 3980, 4210],
      },
    },
  },
  {
    id: 'n2',
    host: 'gpu-h100-02.eu.example.invalid',
    role: '4x H100 · Infer',
    status: 'degraded',
    gpuTempC: 79,
    gpuUtilPct: 94,
    cpuPct: 71,
    diskPct: 78,
    netMbps: 6840,
    agentVersion: 'v2.13.2',
    series: {
      '24h': {
        gpu: [84, 86, 89, 91, 95, 93, 96, 94],
        cpu: [62, 65, 68, 70, 74, 72, 73, 71],
        disk: [72, 73, 74, 75, 76, 77, 77, 78],
        net: [5200, 5600, 6100, 6450, 6900, 6720, 6950, 6840],
      },
      '7d': {
        gpu: [76, 80, 84, 88, 92, 95, 94],
        cpu: [58, 61, 64, 67, 70, 72, 71],
        disk: [66, 68, 70, 72, 74, 76, 78],
        net: [4800, 5100, 5500, 6000, 6500, 6780, 6840],
      },
    },
  },
  {
    id: 'n3',
    host: 'cpu-edge-03.us.example.invalid',
    role: '64c Edge · Ingress',
    status: 'online',
    gpuTempC: 0,
    gpuUtilPct: 0,
    cpuPct: 34,
    diskPct: 44,
    netMbps: 2940,
    agentVersion: 'v2.14.0',
    series: {
      '24h': {
        gpu: [0, 0, 0, 0, 0, 0, 0, 0],
        cpu: [28, 30, 33, 36, 39, 35, 32, 34],
        disk: [42, 42, 43, 43, 43, 44, 44, 44],
        net: [2100, 2350, 2600, 2880, 3120, 2950, 2870, 2940],
      },
      '7d': {
        gpu: [0, 0, 0, 0, 0, 0, 0],
        cpu: [26, 29, 31, 35, 38, 33, 34],
        disk: [40, 41, 41, 42, 43, 43, 44],
        net: [1950, 2200, 2480, 2750, 3010, 2840, 2940],
      },
    },
  },
  {
    id: 'n4',
    host: 'gpu-l40s-04.ap.example.invalid',
    role: '4x L40S · Vision',
    status: 'offline',
    gpuTempC: 0,
    gpuUtilPct: 0,
    cpuPct: 0,
    diskPct: 52,
    netMbps: 0,
    agentVersion: 'v2.13.2',
    series: {
      '24h': {
        gpu: [54, 58, 61, 49, 0, 0, 0, 0],
        cpu: [39, 41, 42, 30, 0, 0, 0, 0],
        disk: [52, 52, 52, 52, 52, 52, 52, 52],
        net: [1820, 1940, 2010, 980, 0, 0, 0, 0],
      },
      '7d': {
        gpu: [52, 55, 59, 60, 48, 0, 0],
        cpu: [36, 38, 40, 41, 29, 0, 0],
        disk: [50, 50, 51, 51, 52, 52, 52],
        net: [1700, 1850, 1920, 1980, 950, 0, 0],
      },
    },
  },
];

const initialRules: AlertRule[] = [
  {
    id: 'ar-1',
    name: { 'zh-CN': 'GPU 温度阈值告警', en: 'GPU Thermal Threshold' },
    threshold: '> 78°C / 5m',
    severity: 'warn',
    silenced: false,
  },
  {
    id: 'ar-2',
    name: { 'zh-CN': '节点心跳丢失', en: 'Node Heartbeat Lost' },
    threshold: '> 60s',
    severity: 'warn',
    silenced: false,
  },
  {
    id: 'ar-3',
    name: { 'zh-CN': 'NVMe 磁盘水位', en: 'NVMe Disk Watermark' },
    threshold: '> 85%',
    severity: 'accent',
    silenced: true,
  },
];

export function FleetMonitor({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [nodes, setNodes] = useState<FleetNode[]>(initialNodes);
  const [selectedId, setSelectedId] = useState<string>(initialNodes[0].id);
  const [windowRange, setWindowRange] = useState<TimeWindow>('24h');
  const [sensor, setSensor] = useState<SensorKey>('gpu');
  const [rules, setRules] = useState<AlertRule[]>(initialRules);
  const [rolloutPct, setRolloutPct] = useState<number>(62);
  const [rolloutPaused, setRolloutPaused] = useState<boolean>(false);

  const activeNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const values = activeNode.series[windowRange][sensor];
  const sparkPoints = buildSparklinePoints(values, 420, 110, 8);
  const latestVal = values[values.length - 1] ?? 0;
  const peakVal = values.length > 0 ? Math.max(...values) : 0;

  const sensorUnit: Record<SensorKey, string> = {
    gpu: '%',
    cpu: '%',
    disk: '%',
    net: ' Mbps',
  };

  const reprobeNode = (id: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              status: 'online',
              gpuTempC: 58,
              gpuUtilPct: 61,
              cpuPct: 36,
              netMbps: 2150,
              series: {
                ...n.series,
                '24h': {
                  ...n.series['24h'],
                  gpu: [54, 58, 61, 49, 44, 52, 58, 61],
                  cpu: [39, 41, 42, 30, 31, 34, 35, 36],
                  net: [1820, 1940, 2010, 980, 1450, 1890, 2040, 2150],
                },
                '7d': {
                  ...n.series['7d'],
                  gpu: [52, 55, 59, 60, 48, 56, 61],
                  cpu: [36, 38, 40, 41, 29, 34, 36],
                  net: [1700, 1850, 1920, 1980, 950, 1820, 2150],
                },
              },
            }
          : n,
      ),
    );
  };

  const offlineCount = nodes.filter((n) => n.status === 'offline').length;

  const advanceRollout = () => {
    if (rolloutPaused) return;
    setRolloutPct((pct) => {
      const next = Math.min(100, pct + 19);
      if (next === 100) {
        setNodes((prev) =>
          prev.map((n) =>
            n.status === 'offline' ? n : { ...n, agentVersion: 'v2.14.0' },
          ),
        );
      }
      return next;
    });
  };

  return (
    <section
      aria-label={zh ? '主机与 GPU 舰队监控面板' : 'Host & GPU Fleet Monitor'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? '主机与 GPU 舰队监控' : 'Host & GPU Fleet Monitor'}
          </h1>
          <span className="pm-badge pm-badge--ok tabular-nums">
            {nodes.filter((n) => n.status === 'online').length}/{nodes.length}{' '}
            {zh ? '在线' : 'online'}
          </span>
        </div>
        <div className="pm-pill-group">
          {(['24h', '7d'] as const).map((w) => (
            <button
              aria-pressed={windowRange === w}
              className="pm-pill"
              key={w}
              onClick={() => setWindowRange(w)}
              type="button"
            >
              {w}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-billing-body">
        <div className="pm-plan-grid">
          {nodes.map((node) => (
            <button
              aria-pressed={node.id === activeNode.id}
              className="pm-card pm-card--btn"
              key={node.id}
              onClick={() => setSelectedId(node.id)}
              type="button"
            >
              <div className="pm-card__actions">
                <strong className="pm-mono-truncate">{node.host}</strong>
                <span
                  className={`pm-badge ${
                    node.status === 'online' ? 'pm-badge--ok' : 'pm-badge--warn'
                  }`}
                >
                  {node.status}
                </span>
              </div>
              <span className="pm-dag-stage">{node.role}</span>
              <div className="pm-pill-group tabular-nums">
                <span className="pm-badge">
                  GPU {node.gpuUtilPct}% · {node.gpuTempC}°C
                </span>
                <span className="pm-badge">CPU {node.cpuPct}%</span>
                <span className="pm-badge">{node.agentVersion}</span>
              </div>
            </button>
          ))}
        </div>

        {activeNode.status === 'offline' ? (
          <div className="pm-panel" role="status">
            <div className="pm-card__actions">
              <strong>
                {zh
                  ? `节点离线 · ${activeNode.host}`
                  : `Node Offline · ${activeNode.host}`}
              </strong>
              <span className="pm-badge pm-badge--warn">
                {zh ? '心跳超时 180s' : 'Heartbeat Lost 180s'}
              </span>
            </div>
            <p className="pm-mail-body">
              {zh
                ? '最近 180 秒未收到遥测心跳，已自动隔离调度流量。可触发带外重新探测恢复采集。'
                : 'No telemetry heartbeat for 180s; scheduling traffic drained. Trigger an out-of-band re-probe to recover.'}
            </p>
            <div className="pm-pill-group">
              <button
                className="pm-btn pm-btn--primary"
                onClick={() => reprobeNode(activeNode.id)}
                type="button"
              >
                {zh ? '重新探测并恢复在线' : 'Re-probe & Restore'}
              </button>
            </div>
          </div>
        ) : (
          <div className="pm-panel">
            <div className="pm-card__actions">
              <strong>
                {activeNode.host} · {windowRange}
              </strong>
              <div className="pm-pill-group">
                {(
                  [
                    { id: 'gpu', label: 'GPU' },
                    { id: 'cpu', label: 'CPU' },
                    { id: 'disk', label: zh ? '磁盘' : 'Disk' },
                    { id: 'net', label: zh ? '网络' : 'Net' },
                  ] as const
                ).map((s) => (
                  <button
                    aria-pressed={sensor === s.id}
                    className="pm-pill"
                    key={s.id}
                    onClick={() => setSensor(s.id)}
                    type="button"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pm-pill-group tabular-nums">
              <span className="pm-badge pm-badge--accent">
                {zh ? '当前' : 'Current'}: {latestVal}
                {sensorUnit[sensor]}
              </span>
              <span className="pm-badge">
                {zh ? '峰值' : 'Peak'}: {peakVal}
                {sensorUnit[sensor]}
              </span>
              <span className="pm-badge">
                {zh ? '磁盘水位' : 'Disk'}: {activeNode.diskPct}%
              </span>
            </div>

            <svg
              aria-label={
                zh
                  ? `${activeNode.host} ${sensor} 时序曲线`
                  : `${activeNode.host} ${sensor} time series`
              }
              className="pm-sparkline"
              role="img"
              viewBox="0 0 420 110"
            >
              <polyline
                className="pm-sparkline__line"
                fill="none"
                points={sparkPoints}
              />
            </svg>
          </div>
        )}

        <div className="pm-eval-cols">
          <div className="pm-panel">
            <div className="pm-card__actions">
              <strong>
                {zh ? '告警规则与静默' : 'Alert Rules & Silencing'}
              </strong>
              <span className="pm-badge tabular-nums">
                {rules.filter((r) => !r.silenced).length}{' '}
                {zh ? '生效' : 'active'}
              </span>
            </div>
            <div className="pm-chunk-list">
              {rules.map((rule) => (
                <div className="pm-card pm-card__actions" key={rule.id}>
                  <div>
                    <strong>{rule.name[locale]}</strong>
                    <div className="pm-dag-stage tabular-nums">
                      {rule.threshold}
                    </div>
                  </div>
                  <button
                    aria-pressed={rule.silenced}
                    className="pm-btn"
                    onClick={() =>
                      setRules((prev) =>
                        prev.map((r) =>
                          r.id === rule.id
                            ? { ...r, silenced: !r.silenced }
                            : r,
                        ),
                      )
                    }
                    type="button"
                  >
                    {rule.silenced
                      ? zh
                        ? '已静默 · 恢复'
                        : 'Silenced · Resume'
                      : zh
                        ? '静默规则'
                        : 'Silence'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pm-panel">
            <div className="pm-card__actions">
              <strong>
                {zh ? 'Agent 滚动升级进度' : 'Agent Rolling Upgrade'}
              </strong>
              <span className="pm-badge pm-badge--accent tabular-nums">
                v2.14.0 · {rolloutPct}%
              </span>
            </div>
            <div
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={rolloutPct}
              className="pm-waterfall-track"
              role="progressbar"
            >
              <div
                className="pm-waterfall-bar"
                style={{ left: '0%', width: `${rolloutPct}%` }}
              />
            </div>
            <div className="pm-pill-group">
              <button
                className="pm-btn pm-btn--primary"
                disabled={rolloutPaused || rolloutPct >= 100}
                onClick={advanceRollout}
                type="button"
              >
                {rolloutPct >= 100
                  ? offlineCount > 0
                    ? zh
                      ? `在线节点已完成（${offlineCount} 台离线待升级）`
                      : `Online Done (${offlineCount} offline pending)`
                    : zh
                      ? '全量升级已完成'
                      : 'Rollout Complete'
                  : zh
                    ? '推进下一批次 (+19%)'
                    : 'Advance Batch (+19%)'}
              </button>
              <button
                aria-pressed={rolloutPaused}
                className="pm-btn"
                onClick={() => setRolloutPaused((p) => !p)}
                type="button"
              >
                {rolloutPaused
                  ? zh
                    ? '已暂停 · 继续'
                    : 'Paused · Resume'
                  : zh
                    ? '暂停灰度'
                    : 'Pause Rollout'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
