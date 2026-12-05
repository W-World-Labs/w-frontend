export type SqlValidationResult =
  | { ok: true }
  | { ok: false; reason: 'empty' | 'mutating' | 'multi_statement' };

const READ_ONLY_PREFIX = /^\s*(select|with|explain|show|describe)\b/i;
const MUTATING_KEYWORDS =
  /\b(insert|update|delete|drop|alter|truncate|create|replace|grant|revoke|merge|call|exec)\b/i;

function stripSqlStrings(sql: string): string {
  return sql.replace(/'(?:''|[^'])*'/g, "''").replace(/"(?:""|[^"])*"/g, '""');
}

export function validateReadOnlySql(sql: string): SqlValidationResult {
  const trimmed = sql.trim();
  if (!trimmed) {
    return { ok: false, reason: 'empty' };
  }
  const stripped = stripSqlStrings(trimmed).replace(/;\s*$/, '');
  if (stripped.includes(';')) {
    return { ok: false, reason: 'multi_statement' };
  }
  if (!READ_ONLY_PREFIX.test(stripped)) {
    return { ok: false, reason: 'mutating' };
  }
  if (MUTATING_KEYWORDS.test(stripped)) {
    return { ok: false, reason: 'mutating' };
  }
  return { ok: true };
}

export interface SqlJobRow {
  id: string;
  cluster: string;
  gpuHours: number;
  status: string;
}

export function applyReadOnlySqlQuery(
  rows: readonly SqlJobRow[],
  sql: string,
): SqlJobRow[] {
  let result = [...rows];

  const statusMatch = /\bwhere\b[\s\S]*?\bstatus\s*=\s*'([^']*)'/i.exec(sql);
  if (statusMatch) {
    const target = statusMatch[1].toLowerCase();
    result = result.filter((r) => r.status.toLowerCase() === target);
  }

  const clusterMatch = /\bcluster\s+like\s*'%([^'%]+)%'/i.exec(sql);
  if (clusterMatch) {
    const needle = clusterMatch[1].toLowerCase();
    result = result.filter((r) => r.cluster.toLowerCase().includes(needle));
  }

  const orderMatch =
    /\border\s+by\s+(id|cluster|gpu_hours|status)(?:\s+(asc|desc))?/i.exec(sql);
  if (orderMatch) {
    const col = orderMatch[1].toLowerCase();
    const dir = orderMatch[2]?.toLowerCase() === 'desc' ? -1 : 1;
    result.sort((a, b) => {
      if (col === 'gpu_hours') return (a.gpuHours - b.gpuHours) * dir;
      const av = col === 'id' ? a.id : col === 'cluster' ? a.cluster : a.status;
      const bv = col === 'id' ? b.id : col === 'cluster' ? b.cluster : b.status;
      return av.localeCompare(bv, undefined, { numeric: true }) * dir;
    });
  }

  const limitMatch = /\blimit\s+(\d+)/i.exec(sql);
  if (limitMatch) {
    const limit = Math.max(0, Number(limitMatch[1]));
    result = result.slice(0, limit);
  }

  return result;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export function paginateRows<T>(
  rows: readonly T[],
  page: number,
  pageSize: number,
): PaginatedResult<T> {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalCount = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safeSize));
  const safePage = Math.min(totalPages, Math.max(1, Math.floor(page)));
  const start = (safePage - 1) * safeSize;
  return {
    items: rows.slice(start, start + safeSize),
    page: safePage,
    pageSize: safeSize,
    totalCount,
    totalPages,
  };
}

export interface UploadPart {
  partNumber: number;
  sizeBytes: number;
  uploadedBytes: number;
  status: 'pending' | 'uploading' | 'done' | 'failed';
}

export interface MultipartProgress {
  completedBytes: number;
  totalBytes: number;
  percent: number;
  failedParts: number;
  doneParts: number;
}

export function computeMultipartProgress(
  parts: readonly UploadPart[],
): MultipartProgress {
  if (parts.length === 0) {
    return {
      completedBytes: 0,
      totalBytes: 0,
      percent: 0,
      failedParts: 0,
      doneParts: 0,
    };
  }
  let completedBytes = 0;
  let totalBytes = 0;
  let failedParts = 0;
  let doneParts = 0;
  for (const p of parts) {
    totalBytes += Math.max(0, p.sizeBytes);
    completedBytes += Math.min(
      Math.max(0, p.sizeBytes),
      Math.max(0, p.uploadedBytes),
    );
    if (p.status === 'failed') failedParts += 1;
    if (p.status === 'done') doneParts += 1;
  }
  const percent =
    totalBytes > 0 ? Math.round((completedBytes / totalBytes) * 100) : 0;
  return { completedBytes, totalBytes, percent, failedParts, doneParts };
}

export function buildSparklinePoints(
  values: readonly number[],
  width: number,
  height: number,
  padding = 6,
): string {
  if (values.length === 0) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerW = Math.max(1, width - padding * 2);
  const innerH = Math.max(1, height - padding * 2);
  const step = values.length > 1 ? innerW / (values.length - 1) : 0;
  return values
    .map((v, i) => {
      const x = padding + i * step;
      const y = padding + innerH - ((v - min) / span) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export interface DuplicateGroup {
  id: string;
  similarityPct: number;
  hash: string;
  primaryName: string;
  duplicateName: string;
  resolution: 'pending' | 'keep_primary' | 'archived';
}

export function filterDuplicateGroups(
  groups: readonly DuplicateGroup[],
  minSimilarityPct: number,
): DuplicateGroup[] {
  return groups.filter((g) => g.similarityPct >= minSimilarityPct);
}
