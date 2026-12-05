import { useMemo, useRef, useState } from 'react';
import {
  computeVirtualWindow,
  serializeCsv,
  serializeJson,
  sortRows,
  type SortDirection,
} from '../lib/data-table';
import type { Locale } from '../lib/preferences';

interface ServiceMetricRow extends Record<string, unknown> {
  id: string;
  host: string;
  region: 'ap-east' | 'eu-west' | 'us-east';
  status: 'healthy' | 'degraded' | 'draining';
  qps: number;
  p99Ms: number;
  errPct: number;
  updatedAt: string;
}

const REGIONS: ServiceMetricRow['region'][] = ['ap-east', 'eu-west', 'us-east'];
const STATUSES: ServiceMetricRow['status'][] = [
  'healthy',
  'healthy',
  'healthy',
  'degraded',
  'draining',
];

const syntheticRows: ServiceMetricRow[] = Array.from(
  { length: 240 },
  (_, i) => {
    const idx = String(i + 1).padStart(3, '0');
    const region = REGIONS[i % REGIONS.length];
    const status = STATUSES[i % STATUSES.length];
    return {
      id: `svc-${idx}`,
      host: `edge-${idx}.${region}.example.invalid`,
      region,
      status,
      qps: 420 + ((i * 73) % 4800),
      p99Ms: Number((12.4 + ((i * 19) % 48) * 0.7).toFixed(1)),
      errPct: status === 'healthy' ? 0.01 : status === 'degraded' ? 0.42 : 0.12,
      updatedAt: `2026-12-05 14:${String(i % 60).padStart(2, '0')}:00`,
    };
  },
);

type ColKey = keyof ServiceMetricRow;

const allColumns: {
  key: ColKey;
  label: { 'zh-CN': string; en: string };
  numeric?: boolean;
}[] = [
  { key: 'id', label: { 'zh-CN': '实例 ID', en: 'Instance' } },
  { key: 'host', label: { 'zh-CN': '脱敏域名', en: 'Endpoint' } },
  { key: 'region', label: { 'zh-CN': '区域', en: 'Region' } },
  { key: 'status', label: { 'zh-CN': '状态', en: 'Status' } },
  { key: 'qps', label: { 'zh-CN': 'QPS', en: 'QPS' }, numeric: true },
  {
    key: 'p99Ms',
    label: { 'zh-CN': 'P99 (ms)', en: 'P99 (ms)' },
    numeric: true,
  },
  {
    key: 'errPct',
    label: { 'zh-CN': '错误率 %', en: 'Error %' },
    numeric: true,
  },
  {
    key: 'updatedAt',
    label: { 'zh-CN': '采样时间', en: 'Sampled At' },
    numeric: true,
  },
];

export function DataTableKit({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [query, setQuery] = useState('');
  const [density, setDensity] = useState<'compact' | 'standard'>('compact');
  const [sortKey, setSortKey] = useState<ColKey>('p99Ms');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [hiddenCols, setHiddenCols] = useState<Set<ColKey>>(new Set());
  const [scrollTop, setScrollTop] = useState(0);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const rowHeight = density === 'compact' ? 34 : 44;
  const viewportHeight = 320;

  const visibleCols = useMemo(
    () => allColumns.filter((c) => !hiddenCols.has(c.key)),
    [hiddenCols],
  );

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? syntheticRows.filter((r) =>
          `${r.id} ${r.host} ${r.region} ${r.status}`.toLowerCase().includes(q),
        )
      : syntheticRows;
    return sortRows(filtered, sortKey, sortDir);
  }, [query, sortKey, sortDir]);

  const viewportRef = useRef<HTMLDivElement>(null);

  const resetViewportScroll = () => {
    setScrollTop(0);
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }
  };

  const win = computeVirtualWindow(
    filteredAndSorted.length,
    rowHeight,
    viewportHeight,
    scrollTop,
    4,
  );
  const slice = filteredAndSorted.slice(win.startIndex, win.endIndex);

  const toggleSort = (key: ColKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleCol = (key: ColKey) => {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else if (allColumns.length - next.size > 1) {
        next.add(key);
      }
      return next;
    });
  };

  const triggerDownload = (format: 'csv' | 'json') => {
    const colSpecs = visibleCols.map((c) => ({
      key: c.key,
      label: c.label[locale],
    }));
    const body =
      format === 'csv'
        ? serializeCsv(filteredAndSorted, colSpecs)
        : serializeJson(filteredAndSorted, colSpecs);
    if (
      typeof Blob !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      const blob = new Blob([body], {
        type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `w-frontend-metrics.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    }
    setExportNotice(
      zh
        ? `已导出 ${filteredAndSorted.length} 行（${format.toUpperCase()}）`
        : `Exported ${filteredAndSorted.length} rows (${format.toUpperCase()})`,
    );
  };

  return (
    <section
      aria-label={
        zh ? '高密度虚拟数据表套件' : 'High-Density Virtual Data Table'
      }
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh ? '高密度虚拟数据表套件' : 'High-Density Virtual Data Table'}
          </h1>
          <span className="pm-badge tabular-nums">
            {filteredAndSorted.length} / {syntheticRows.length}{' '}
            {zh ? '行' : 'rows'}
          </span>
        </div>
        <div className="pm-pill-group">
          <button
            aria-pressed={density === 'compact'}
            className="pm-pill"
            onClick={() => setDensity('compact')}
            type="button"
          >
            {zh ? '紧凑密度' : 'Compact'}
          </button>
          <button
            aria-pressed={density === 'standard'}
            className="pm-pill"
            onClick={() => setDensity('standard')}
            type="button"
          >
            {zh ? '标准密度' : 'Standard'}
          </button>
          <button
            className="pm-btn"
            onClick={() => triggerDownload('csv')}
            type="button"
          >
            {zh ? '导出 CSV' : 'Export CSV'}
          </button>
          <button
            className="pm-btn pm-btn--primary"
            onClick={() => triggerDownload('json')}
            type="button"
          >
            {zh ? '导出 JSON' : 'Export JSON'}
          </button>
        </div>
      </header>

      <div className="pm-billing-body">
        <div className="pm-card__actions">
          <input
            aria-label={zh ? '筛选表格行' : 'Filter table rows'}
            className="pm-input pm-dt-search"
            onChange={(e) => {
              setQuery(e.target.value);
              resetViewportScroll();
            }}
            placeholder={
              zh
                ? '按实例 ID / example.invalid / 区域 / 状态过滤...'
                : 'Filter by instance, example.invalid host, region, status...'
            }
            value={query}
          />
          {exportNotice && (
            <span className="pm-badge pm-badge--ok" role="status">
              {exportNotice}
            </span>
          )}
        </div>

        <div
          className="pm-pill-group"
          role="group"
          aria-label={zh ? '列显隐控制' : 'Column visibility'}
        >
          {allColumns.map((col) => {
            const visible = !hiddenCols.has(col.key);
            return (
              <button
                aria-pressed={visible}
                className="pm-pill"
                key={col.key}
                onClick={() => toggleCol(col.key)}
                type="button"
              >
                {visible ? '✓ ' : ''}
                {col.label[locale]}
              </button>
            );
          })}
        </div>

        <div
          aria-label={
            zh
              ? '可键盘横向滚动的高密度数据表'
              : 'Keyboard-scrollable virtual data table'
          }
          className="pm-dt-viewport"
          data-density={density}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          ref={viewportRef}
          style={{ maxHeight: `${viewportHeight}px` }}
          tabIndex={0}
        >
          <table className="pm-md-table pm-dt-table">
            <thead>
              <tr>
                {visibleCols.map((col) => (
                  <th
                    aria-sort={
                      sortKey === col.key
                        ? sortDir === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                    key={col.key}
                  >
                    <button
                      className="pm-dt-sort"
                      onClick={() => toggleSort(col.key)}
                      type="button"
                    >
                      <span>{col.label[locale]}</span>
                      <span aria-hidden="true">
                        {sortKey === col.key
                          ? sortDir === 'asc'
                            ? '▲'
                            : '▼'
                          : '↕'}
                      </span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {win.topPadding > 0 && (
                <tr aria-hidden="true">
                  <td
                    colSpan={visibleCols.length}
                    style={{ height: `${win.topPadding}px`, padding: 0 }}
                  />
                </tr>
              )}
              {slice.map((row) => (
                <tr key={row.id} style={{ height: `${rowHeight}px` }}>
                  {visibleCols.map((col) => (
                    <td
                      className={col.numeric ? 'tabular-nums' : undefined}
                      key={col.key}
                    >
                      {col.key === 'status' ? (
                        <span
                          className={`pm-badge ${
                            row.status === 'healthy'
                              ? 'pm-badge--ok'
                              : row.status === 'degraded'
                                ? 'pm-badge--warn'
                                : 'pm-badge--accent'
                          }`}
                        >
                          {row.status}
                        </span>
                      ) : (
                        String(row[col.key])
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {win.bottomPadding > 0 && (
                <tr aria-hidden="true">
                  <td
                    colSpan={visibleCols.length}
                    style={{ height: `${win.bottomPadding}px`, padding: 0 }}
                  />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
