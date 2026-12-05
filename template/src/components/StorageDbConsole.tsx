import { useState } from 'react';
import {
  applyReadOnlySqlQuery,
  computeMultipartProgress,
  paginateRows,
  validateReadOnlySql,
  type UploadPart,
} from '../lib/ops-workbench';
import type { Locale } from '../lib/preferences';

type ConsoleTab = 'storage' | 'sql' | 'deploy';

interface BucketEntry {
  name: string;
  kind: 'dir' | 'file';
  size: string;
  updatedAt: string;
}

const bucketFiles: Record<string, BucketEntry[]> = {
  'assets-prod': [
    {
      name: 'releases/',
      kind: 'dir',
      size: '—',
      updatedAt: '2026-12-05 14:10',
    },
    {
      name: 'bundle-v2.14.tar.gz',
      kind: 'file',
      size: '48.2 MB',
      updatedAt: '2026-12-05 14:08',
    },
    {
      name: 'manifest.json',
      kind: 'file',
      size: '14.6 KB',
      updatedAt: '2026-12-05 14:08',
    },
  ],
  'ml-checkpoints': [
    {
      name: 'qwen-lora-r16/',
      kind: 'dir',
      size: '—',
      updatedAt: '2026-12-05 12:30',
    },
    {
      name: 'step-04000.safetensors',
      kind: 'file',
      size: '1.84 GB',
      updatedAt: '2026-12-05 12:25',
    },
  ],
  'audit-archive': [
    {
      name: '2026-12-05-events.parquet',
      kind: 'file',
      size: '212 MB',
      updatedAt: '2026-12-05 00:05',
    },
  ],
};

const initialParts: UploadPart[] = [
  { partNumber: 1, sizeBytes: 64, uploadedBytes: 64, status: 'done' },
  { partNumber: 2, sizeBytes: 64, uploadedBytes: 64, status: 'done' },
  { partNumber: 3, sizeBytes: 64, uploadedBytes: 24, status: 'failed' },
  { partNumber: 4, sizeBytes: 64, uploadedBytes: 0, status: 'pending' },
];

const sampleSqlRows = Array.from({ length: 12 }, (_, i) => ({
  id: `job-${String(i + 101)}`,
  cluster: i % 2 === 0 ? 'ap-east.example.invalid' : 'eu-west.example.invalid',
  gpuHours: Number((1.4 + i * 0.65).toFixed(2)),
  status: i % 4 === 0 ? 'queued' : 'completed',
}));

const DEFAULT_SQL =
  'SELECT id, cluster, gpu_hours, status FROM gpu_jobs ORDER BY id DESC LIMIT 12;';

interface ReleaseItem {
  id: string;
  label: string;
  createdAt: string;
  active: boolean;
}

const initialReleases: ReleaseItem[] = [
  {
    id: 'rel-104',
    label: 'dist-20261205-a1',
    createdAt: '14:22',
    active: true,
  },
  {
    id: 'rel-103',
    label: 'dist-20261204-f8',
    createdAt: '19:05',
    active: false,
  },
];

export function StorageDbConsole({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [tab, setTab] = useState<ConsoleTab>('storage');
  const [bucket, setBucket] = useState<string>('assets-prod');
  const [parts, setParts] = useState<UploadPart[]>(initialParts);

  const [sqlText, setSqlText] = useState<string>(DEFAULT_SQL);
  const [executedSql, setExecutedSql] = useState<string>(DEFAULT_SQL);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [sqlPage, setSqlPage] = useState<number>(1);

  const [releases, setReleases] = useState<ReleaseItem[]>(initialReleases);
  const [speedSample, setSpeedSample] = useState({
    downMbps: 942.6,
    upMbps: 886.4,
    jitterMs: 0.42,
    running: false,
  });

  const progress = computeMultipartProgress(parts);
  const queriedRows = applyReadOnlySqlQuery(sampleSqlRows, executedSql);
  const pageResult = paginateRows(queriedRows, sqlPage, 5);

  const retryFailedParts = () => {
    setParts((prev) =>
      prev.map((p) =>
        p.status === 'failed' || p.status === 'pending'
          ? { ...p, uploadedBytes: p.sizeBytes, status: 'done' }
          : p,
      ),
    );
  };

  const runSql = () => {
    const check = validateReadOnlySql(sqlText);
    if (!check.ok) {
      setSqlError(
        check.reason === 'empty'
          ? zh
            ? '查询语句不能为空。'
            : 'SQL query cannot be empty.'
          : check.reason === 'multi_statement'
            ? zh
              ? '只读工作台禁止多语句分号串联执行。'
              : 'Multi-statement queries are blocked in read-only mode.'
            : zh
              ? '仅允许 SELECT / WITH / EXPLAIN 只读查询，已拦截写入操作。'
              : 'Read-only mode allows SELECT / WITH / EXPLAIN only; mutation blocked.',
      );
      return;
    }
    setSqlError(null);
    setExecutedSql(sqlText);
    setSqlPage(1);
  };

  const triggerDropDeploy = () => {
    const nextNum = 105 + (releases.length - initialReleases.length);
    setReleases((prev) => [
      {
        id: `rel-${nextNum}`,
        label: `dist-drop-${nextNum}`,
        createdAt: '15:48',
        active: true,
      },
      ...prev.map((r) => ({ ...r, active: false })),
    ]);
  };

  const rollbackRelease = (id: string) => {
    setReleases((prev) => prev.map((r) => ({ ...r, active: r.id === id })));
  };

  const runSpeedtest = () => {
    setSpeedSample((s) => ({
      downMbps: Number((910 + ((s.downMbps * 7) % 75)).toFixed(1)),
      upMbps: Number((850 + ((s.upMbps * 5) % 80)).toFixed(1)),
      jitterMs: Number((0.28 + ((s.jitterMs * 3) % 0.4)).toFixed(2)),
      running: !s.running,
    }));
  };

  return (
    <section
      aria-label={
        zh
          ? '对象存储、只读 SQL 与静态发布台'
          : 'Storage, Read-Only SQL & Deploy'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <h1 className="pm-bar__title">
          {zh
            ? '对象存储、只读 SQL 与静态发布'
            : 'Object Storage, SQL & Static Deploy'}
        </h1>
        <div className="pm-pill-group">
          {(
            [
              {
                id: 'storage',
                label: zh ? '对象存储与分片' : 'Object Storage',
              },
              { id: 'sql', label: zh ? '只读 SQL 控制台' : 'Read-Only SQL' },
              {
                id: 'deploy',
                label: zh ? '拖拽发布/质检/测速' : 'Deploy & Speed',
              },
            ] as const
          ).map((item) => (
            <button
              aria-pressed={tab === item.id}
              className="pm-pill"
              key={item.id}
              onClick={() => setTab(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-billing-body">
        {tab === 'storage' && (
          <>
            <div className="pm-pill-group">
              {Object.keys(bucketFiles).map((b) => (
                <button
                  aria-pressed={bucket === b}
                  className="pm-pill"
                  key={b}
                  onClick={() => setBucket(b)}
                  type="button"
                >
                  {b}
                </button>
              ))}
            </div>
            <div
              aria-label={zh ? '存储对象列表' : 'Bucket object list'}
              className="pm-table-scroll"
              role="region"
              tabIndex={0}
            >
              <table className="pm-md-table">
                <thead>
                  <tr>
                    <th>{zh ? '对象路径' : 'Object Key'}</th>
                    <th>{zh ? '类型' : 'Kind'}</th>
                    <th>{zh ? '大小' : 'Size'}</th>
                    <th>{zh ? '更新时间' : 'Updated'}</th>
                  </tr>
                </thead>
                <tbody>
                  {(bucketFiles[bucket] ?? []).map((entry) => (
                    <tr key={entry.name}>
                      <td>{entry.name}</td>
                      <td>{entry.kind}</td>
                      <td className="tabular-nums">{entry.size}</td>
                      <td className="tabular-nums">{entry.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pm-panel">
              <div className="pm-card__actions">
                <strong>
                  {zh ? '分片上传队列' : 'Multipart Upload Queue'} ·{' '}
                  {progress.percent}%
                </strong>
                <span
                  className={`pm-badge tabular-nums ${progress.failedParts > 0 ? 'pm-badge--warn' : 'pm-badge--ok'}`}
                >
                  {progress.doneParts}/{parts.length}{' '}
                  {zh ? '分片完成' : 'parts'}
                </span>
              </div>
              <div
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={progress.percent}
                className="pm-waterfall-track"
                role="progressbar"
              >
                <div
                  className="pm-waterfall-bar"
                  style={{ left: '0%', width: `${progress.percent}%` }}
                />
              </div>
              <div className="pm-pill-group">
                <button
                  className="pm-btn pm-btn--primary"
                  disabled={progress.percent === 100}
                  onClick={retryFailedParts}
                  type="button"
                >
                  {progress.percent === 100
                    ? zh
                      ? '全部分片已完成'
                      : 'Upload Complete'
                    : zh
                      ? '重试失败并完成上传'
                      : 'Retry Failed & Complete'}
                </button>
              </div>
            </div>
          </>
        )}

        {tab === 'sql' && (
          <div className="pm-panel">
            <div className="pm-card__actions">
              <strong>
                {zh ? '只读分页 SQL 查询' : 'Read-Only Paginated SQL'}
              </strong>
              <span className="pm-badge pm-badge--ok">READ ONLY</span>
            </div>
            <textarea
              aria-label={zh ? 'SQL 查询输入' : 'SQL query input'}
              className="pm-input"
              onChange={(e) => setSqlText(e.target.value)}
              rows={3}
              value={sqlText}
            />
            <div className="pm-pill-group">
              <button
                className="pm-btn pm-btn--primary"
                onClick={runSql}
                type="button"
              >
                {zh ? '执行查询' : 'Run Query'}
              </button>
              <button
                className="pm-btn"
                onClick={() => {
                  setSqlText(DEFAULT_SQL);
                  setExecutedSql(DEFAULT_SQL);
                  setSqlError(null);
                  setSqlPage(1);
                }}
                type="button"
              >
                {zh ? '恢复示例查询' : 'Reset Sample SQL'}
              </button>
            </div>
            {sqlError && (
              <div className="pm-card pm-card__actions" role="alert">
                <span className="pm-badge pm-badge--warn">{sqlError}</span>
                <button
                  className="pm-btn"
                  onClick={() => {
                    setSqlText(DEFAULT_SQL);
                    setExecutedSql(DEFAULT_SQL);
                    setSqlError(null);
                    setSqlPage(1);
                  }}
                  type="button"
                >
                  {zh ? '恢复安全查询' : 'Restore Safe Query'}
                </button>
              </div>
            )}
            <div
              aria-label={zh ? 'SQL 查询结果表' : 'SQL query results table'}
              className="pm-table-scroll"
              role="region"
              tabIndex={0}
            >
              <table className="pm-md-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>{zh ? '集群' : 'Cluster'}</th>
                    <th>GPU Hours</th>
                    <th>{zh ? '状态' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageResult.items.map((row) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.cluster}</td>
                      <td className="tabular-nums">{row.gpuHours}</td>
                      <td>{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pm-card__actions">
              <span className="pm-dag-stage tabular-nums">
                {zh ? '第' : 'Page'} {pageResult.page} / {pageResult.totalPages}
              </span>
              <div className="pm-pill-group">
                <button
                  className="pm-btn"
                  disabled={pageResult.page <= 1}
                  onClick={() => setSqlPage((p) => Math.max(1, p - 1))}
                  type="button"
                >
                  {zh ? '上一页' : 'Prev'}
                </button>
                <button
                  className="pm-btn"
                  disabled={pageResult.page >= pageResult.totalPages}
                  onClick={() =>
                    setSqlPage((p) => Math.min(pageResult.totalPages, p + 1))
                  }
                  type="button"
                >
                  {zh ? '下一页' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'deploy' && (
          <div className="pm-eval-cols">
            <div className="pm-panel">
              <div className="pm-card__actions">
                <strong>
                  {zh
                    ? '静态文件夹拖放发布与回滚'
                    : 'Static Drop Deploy & Rollback'}
                </strong>
                <button
                  className="pm-btn pm-btn--primary"
                  onClick={triggerDropDeploy}
                  type="button"
                >
                  {zh ? '模拟拖入 dist/ 发布' : 'Simulate dist/ Drop'}
                </button>
              </div>
              <div className="pm-chunk-list">
                {releases.map((rel) => (
                  <div className="pm-card pm-card__actions" key={rel.id}>
                    <div>
                      <strong>{rel.label}</strong>
                      <div className="pm-dag-stage tabular-nums">
                        {rel.id} · {rel.createdAt}
                      </div>
                    </div>
                    {rel.active ? (
                      <span className="pm-badge pm-badge--ok">
                        {zh ? '线上生效' : 'Live'}
                      </span>
                    ) : (
                      <button
                        className="pm-btn"
                        onClick={() => rollbackRelease(rel.id)}
                        type="button"
                      >
                        {zh ? '回滚到此版本' : 'Rollback'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pm-panel">
              <div className="pm-card__actions">
                <strong>
                  {zh
                    ? '质检基准报告与局域网测速'
                    : 'Server Audit & LAN Speedtest'}
                </strong>
                <button className="pm-btn" onClick={runSpeedtest} type="button">
                  {zh ? '重新采样测速' : 'Resample Speedtest'}
                </button>
              </div>
              <div className="pm-plan-grid tabular-nums">
                <article className="pm-card">
                  <span className="pm-dag-stage">
                    {zh ? '下行速率' : 'Download'}
                  </span>
                  <strong>{speedSample.downMbps} Mbps</strong>
                </article>
                <article className="pm-card">
                  <span className="pm-dag-stage">
                    {zh ? '上行速率' : 'Upload'}
                  </span>
                  <strong>{speedSample.upMbps} Mbps</strong>
                </article>
                <article className="pm-card">
                  <span className="pm-dag-stage">{zh ? '抖动' : 'Jitter'}</span>
                  <strong>{speedSample.jitterMs} ms</strong>
                </article>
              </div>
              <code className="pm-md-inline-code pm-console-code">
                AUDIT-SHARE:
                https://audit.example.invalid/report/bench-2026-12-05 · CPU
                94/100 · NVMe 6.8 GB/s
              </code>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
