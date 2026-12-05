import { lazy, useState } from 'react';
import type { Locale } from '../lib/preferences';
import { LazyModuleShell } from './LazyModuleShell';
import type { SshConnState } from './WebSshTerminalInner';

const LazyWebSshTerminal = lazy(() => import('./WebSshTerminalInner'));

interface MeshNode {
  id: string;
  label: string;
  kind: 'gateway' | 'service' | 'container' | 'sdwan';
  ip: string;
  status: 'healthy' | 'degraded';
  peers: string[];
}

interface FlowEntry {
  id: string;
  src: string;
  dst: string;
  protocol: 'WireGuard' | 'gRPC' | 'HTTPS';
  rttMs: number;
  throughputMbps: number;
  state: 'established' | 'retrying';
}

const meshNodes: MeshNode[] = [
  {
    id: 'gw-1',
    label: 'edge-gw.ap.example.invalid',
    kind: 'gateway',
    ip: '198.51.100.10',
    status: 'healthy',
    peers: ['svc-api.example.invalid', 'sdwan-eu.example.invalid'],
  },
  {
    id: 'svc-1',
    label: 'svc-api.example.invalid',
    kind: 'service',
    ip: '198.51.100.21',
    status: 'healthy',
    peers: ['ctr-worker-01.example.invalid'],
  },
  {
    id: 'ctr-1',
    label: 'ctr-worker-01.example.invalid',
    kind: 'container',
    ip: '198.51.100.34',
    status: 'healthy',
    peers: ['svc-api.example.invalid'],
  },
  {
    id: 'sdwan-1',
    label: 'sdwan-eu.example.invalid',
    kind: 'sdwan',
    ip: '198.51.100.88',
    status: 'degraded',
    peers: ['edge-gw.ap.example.invalid'],
  },
];

const flowEntries: FlowEntry[] = [
  {
    id: 'f1',
    src: 'edge-gw.ap.example.invalid',
    dst: 'svc-api.example.invalid',
    protocol: 'gRPC',
    rttMs: 4.2,
    throughputMbps: 1420,
    state: 'established',
  },
  {
    id: 'f2',
    src: 'edge-gw.ap.example.invalid',
    dst: 'sdwan-eu.example.invalid',
    protocol: 'WireGuard',
    rttMs: 118.6,
    throughputMbps: 640,
    state: 'retrying',
  },
  {
    id: 'f3',
    src: 'svc-api.example.invalid',
    dst: 'ctr-worker-01.example.invalid',
    protocol: 'HTTPS',
    rttMs: 1.8,
    throughputMbps: 2380,
    state: 'established',
  },
];

export function TerminalTopology({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [terminalMounted, setTerminalMounted] = useState(false);
  const [connState, setConnState] = useState<SshConnState>('connected');
  const [selectedNodeId, setSelectedNodeId] = useState(meshNodes[0].id);
  const [flowFilter, setFlowFilter] = useState<
    'all' | 'established' | 'retrying'
  >('all');

  const selectedNode =
    meshNodes.find((n) => n.id === selectedNodeId) ?? meshNodes[0];
  const visibleFlows =
    flowFilter === 'all'
      ? flowEntries
      : flowEntries.filter((f) => f.state === flowFilter);

  return (
    <section
      aria-label={zh ? 'WebSSH 终端与组网拓扑' : 'WebSSH & Mesh Topology'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? 'WebSSH 终端与组网拓扑' : 'WebSSH Terminal & Mesh Topology'}
          </h1>
          <span
            className={`pm-badge ${connState === 'connected' ? 'pm-badge--ok' : 'pm-badge--warn'}`}
          >
            {connState}
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            className="pm-btn pm-btn--primary"
            onClick={() => {
              setTerminalMounted(true);
              setConnState('connected');
            }}
            type="button"
          >
            {terminalMounted
              ? zh
                ? '终端已按需加载'
                : 'Terminal Loaded'
              : zh
                ? '按需加载 WebSSH'
                : 'Load WebSSH'}
          </button>
          <button
            className="pm-btn"
            onClick={() =>
              setConnState((s) =>
                s === 'connected' ? 'disconnected' : 'connected',
              )
            }
            type="button"
          >
            {connState === 'connected'
              ? zh
                ? '模拟断连'
                : 'Simulate Drop'
              : zh
                ? '恢复连接'
                : 'Reconnect'}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        {terminalMounted ? (
          <LazyModuleShell
            locale={locale}
            title={{ 'zh-CN': '嵌入式 WebSSH 终端', en: 'Embedded WebSSH' }}
          >
            <LazyWebSshTerminal
              connState={connState}
              host={selectedNode.label}
              key={selectedNode.label}
              locale={locale}
              onReconnect={() => setConnState('connected')}
            />
          </LazyModuleShell>
        ) : (
          <div className="pm-panel">
            <strong>
              {zh
                ? 'WebSSH 终端按需懒加载（未触发前零额外体积）'
                : 'On-Demand Lazy WebSSH (Zero Upfront Bundle Cost)'}
            </strong>
            <p className="pm-mail-body">
              {zh
                ? `点击「按需加载 WebSSH」以动态 import() 挂载目标节点 ${selectedNode.label} 的交互沙箱终端。`
                : `Click "Load WebSSH" to dynamically import() the sandbox terminal for ${selectedNode.label}.`}
            </p>
          </div>
        )}

        <div className="pm-eval-cols">
          <div className="pm-panel">
            <strong>
              {zh
                ? '服务 / 容器 / SD-WAN 拓扑节点'
                : 'Service / Container / SD-WAN Topology'}
            </strong>
            <div className="pm-chunk-list">
              {meshNodes.map((node) => (
                <button
                  aria-pressed={node.id === selectedNode.id}
                  className="pm-card pm-card--btn"
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  type="button"
                >
                  <div className="pm-card__actions">
                    <strong>{node.label}</strong>
                    <span
                      className={`pm-badge ${node.status === 'healthy' ? 'pm-badge--ok' : 'pm-badge--warn'}`}
                    >
                      {node.kind} · {node.status}
                    </span>
                  </div>
                  <div className="pm-dag-stage tabular-nums">
                    {node.ip} · {zh ? '对等节点' : 'Peers'}:{' '}
                    {node.peers.join(', ')}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="pm-panel">
            <div className="pm-card__actions">
              <strong>{zh ? '连接流表' : 'Connection Flow Table'}</strong>
              <div className="pm-pill-group">
                {(['all', 'established', 'retrying'] as const).map((f) => (
                  <button
                    aria-pressed={flowFilter === f}
                    className="pm-pill"
                    key={f}
                    onClick={() => setFlowFilter(f)}
                    type="button"
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div
              aria-label={zh ? '连接流表' : 'Connection flow table'}
              className="pm-table-scroll"
              role="region"
              tabIndex={0}
            >
              <table className="pm-md-table">
                <thead>
                  <tr>
                    <th>{zh ? '源节点' : 'Source'}</th>
                    <th>{zh ? '目标节点' : 'Destination'}</th>
                    <th>{zh ? '协议' : 'Proto'}</th>
                    <th>RTT (ms)</th>
                    <th>Mbps</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleFlows.map((flow) => (
                    <tr key={flow.id}>
                      <td>{flow.src}</td>
                      <td>{flow.dst}</td>
                      <td>{flow.protocol}</td>
                      <td className="tabular-nums">{flow.rttMs}</td>
                      <td className="tabular-nums">{flow.throughputMbps}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
