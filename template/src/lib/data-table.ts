export type SortDirection = 'asc' | 'desc';

export interface VirtualWindow {
  startIndex: number;
  endIndex: number;
  topPadding: number;
  bottomPadding: number;
}

export function computeVirtualWindow(
  totalCount: number,
  rowHeight: number,
  viewportHeight: number,
  scrollTop: number,
  overscan = 4,
): VirtualWindow {
  if (totalCount <= 0 || rowHeight <= 0) {
    return { startIndex: 0, endIndex: 0, topPadding: 0, bottomPadding: 0 };
  }
  const safeScroll = Math.max(0, scrollTop);
  const visibleCount = Math.max(1, Math.ceil(viewportHeight / rowHeight));
  const rawStart = Math.floor(safeScroll / rowHeight);
  const startIndex = Math.max(0, rawStart - overscan);
  const endIndex = Math.min(totalCount, rawStart + visibleCount + overscan);
  const topPadding = startIndex * rowHeight;
  const bottomPadding = Math.max(0, (totalCount - endIndex) * rowHeight);
  return { startIndex, endIndex, topPadding, bottomPadding };
}

export function sortRows<T>(
  rows: readonly T[],
  key: keyof T,
  direction: SortDirection,
): T[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = a[key];
    const vb = b[key];
    if (typeof va === 'number' && typeof vb === 'number') {
      return (va - vb) * factor;
    }
    return (
      String(va).localeCompare(String(vb), 'en', { numeric: true }) * factor
    );
  });
}

function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function serializeCsv<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly { key: keyof T; label: string }[],
): string {
  const header = columns.map((c) => escapeCsvCell(c.label)).join(',');
  const lines = rows.map((row) =>
    columns.map((c) => escapeCsvCell(row[c.key])).join(','),
  );
  return [header, ...lines].join('\r\n');
}

export function serializeJson<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly { key: keyof T }[],
): string {
  const projected = rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const c of columns) {
      out[String(c.key)] = row[c.key];
    }
    return out;
  });
  return JSON.stringify(projected, null, 2);
}
