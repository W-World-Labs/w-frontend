import { useState } from 'react';
import type { Locale } from '../lib/preferences';

export type SshConnState = 'connected' | 'reconnecting' | 'disconnected';

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'out' | 'err';
  text: string;
}

function buildInitialLines(host: string): TerminalLine[] {
  return [
    {
      id: 1,
      kind: 'out',
      text: `W-SSH Proxy v2.4 · session=ssh-demo-01 · host=${host} (read-only sandbox)`,
    },
    { id: 2, kind: 'cmd', text: `ops@${host}:~$ uptime` },
    {
      id: 3,
      kind: 'out',
      text: ' 15:42:10 up 48 days, 04:18,  1 user,  load average: 0.42, 0.39, 0.35',
    },
  ];
}

function evaluateSandboxCommand(cmd: string): string {
  const normalized = cmd.trim().toLowerCase();
  if (normalized === 'help') {
    return 'Available synthetic commands: help, uptime, nvidia-smi, wg show, clear';
  }
  if (normalized === 'uptime') {
    return ' 15:43:02 up 48 days, 04:19,  1 user,  load average: 0.44, 0.40, 0.35';
  }
  if (normalized === 'nvidia-smi') {
    return 'GPU 0: Synthetic-A100-80GB | Temp 62C | Util 78% | Mem 54210MiB / 81920MiB';
  }
  if (normalized === 'wg show') {
    return 'interface: wg0 · peers: 4 active · mesh-gateway.example.invalid:51820 · latest handshake 14s ago';
  }
  return `sandbox: command not found: ${cmd.trim()} (try "help")`;
}

export default function WebSshTerminalInner({
  locale,
  host,
  connState,
  onReconnect,
}: {
  locale: Locale;
  host: string;
  connState: SshConnState;
  onReconnect: () => void;
}) {
  const zh = locale === 'zh-CN';
  const [lines, setLines] = useState<TerminalLine[]>(() =>
    buildInitialLines(host),
  );
  const [input, setInput] = useState('');

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || connState !== 'connected') return;
    if (trimmed.toLowerCase() === 'clear') {
      setLines([]);
      setInput('');
      return;
    }
    const output = evaluateSandboxCommand(trimmed);
    setLines((prev) => [
      ...prev,
      { id: prev.length + 1, kind: 'cmd', text: `ops@${host}:~$ ${trimmed}` },
      { id: prev.length + 2, kind: 'out', text: output },
    ]);
    setInput('');
  };

  return (
    <div className="pm-ssh-shell">
      <div className="pm-ssh-output" role="log" aria-live="polite">
        {lines.length === 0 ? (
          <span className="pm-ssh-line">
            {zh
              ? '终端已清屏，输入 help 查看可用沙箱命令。'
              : 'Terminal cleared. Type "help" for sandbox commands.'}
          </span>
        ) : (
          lines.map((line) => (
            <div
              className={`pm-ssh-line ${line.kind === 'cmd' ? 'pm-ssh-line--cmd' : ''}`}
              key={line.id}
            >
              {line.text}
            </div>
          ))
        )}
      </div>

      {connState !== 'connected' ? (
        <div className="pm-card__actions">
          <span className="pm-badge pm-badge--warn">
            {connState === 'reconnecting'
              ? zh
                ? '正在指数退避重连 WebSSH 通道...'
                : 'Reconnecting WebSSH channel with backoff...'
              : zh
                ? '会话已断开（网络抖动或空闲超时）'
                : 'Session disconnected (network drop or idle timeout)'}
          </span>
          <button
            className="pm-btn pm-btn--primary"
            onClick={onReconnect}
            type="button"
          >
            {zh ? '立即重连' : 'Reconnect Now'}
          </button>
        </div>
      ) : (
        <form
          className="pm-card__actions"
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
        >
          <input
            aria-label={zh ? '输入沙箱终端命令' : 'Enter sandbox shell command'}
            className="pm-input"
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              zh
                ? '输入 help / uptime / nvidia-smi / wg show / clear'
                : 'Type help / uptime / nvidia-smi / wg show / clear'
            }
            value={input}
          />
          <button className="pm-btn pm-btn--primary" type="submit">
            {zh ? '执行' : 'Run'}
          </button>
        </form>
      )}
    </div>
  );
}
