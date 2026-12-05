export type RoadmapDomain =
  | 'all'
  | 'ai'
  | 'ops'
  | 'data'
  | 'spatial'
  | 'research'
  | 'security'
  | 'vertical'
  | 'productivity'
  | 'saas';

export interface DomainModuleMeta<TId extends string = string> {
  id: TId;
  idx: string;
  domain: Exclude<RoadmapDomain, 'all'>;
  label: { 'zh-CN': string; en: string };
}

export function filterModulesByDomainAndQuery<TId extends string>(
  items: DomainModuleMeta<TId>[],
  domain: RoadmapDomain,
  query: string,
): DomainModuleMeta<TId>[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (domain !== 'all' && item.domain !== domain) return false;
    if (!q) return true;
    return (
      item.idx.includes(q) ||
      item.label['zh-CN'].toLowerCase().includes(q) ||
      item.label.en.toLowerCase().includes(q) ||
      item.domain.includes(q)
    );
  });
}

export interface ResearchItem {
  id: string;
  kind: 'paper' | 'patent';
  title: string;
  venue: string;
  year: number;
  impactFactor: number;
  citations: number;
  familyCount: number;
  excerpt: string;
  claims?: string[];
}

export function filterResearchItems(
  items: ResearchItem[],
  query: string,
  kind: 'all' | 'paper' | 'patent',
  minImpact: number,
): ResearchItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (kind !== 'all' && item.kind !== kind) return false;
    if (item.impactFactor < minImpact) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.venue.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q) ||
      (item.claims ?? []).some((c) => c.toLowerCase().includes(q))
    );
  });
}

export interface SecurityConnection {
  id: string;
  host: string;
  process: string;
  dest: string;
  severity: 'low' | 'medium' | 'high';
  mitigatedByRule: string;
  minStep: number;
}

export function computeSecurityRiskSummary(
  connections: SecurityConnection[],
  stepIdx: number,
  enabledRules: Set<string>,
  isolatedIds: Set<string>,
): { activeCount: number; blockedCount: number; riskScore: number } {
  const visible = connections.filter((c) => stepIdx >= c.minStep);
  let blockedCount = 0;
  let riskScore = 0;
  for (const conn of visible) {
    const blocked =
      isolatedIds.has(conn.id) || enabledRules.has(conn.mitigatedByRule);
    if (blocked) {
      blockedCount += 1;
    } else {
      riskScore +=
        conn.severity === 'high' ? 35 : conn.severity === 'medium' ? 18 : 6;
    }
  }
  return {
    activeCount: visible.length,
    blockedCount,
    riskScore: Math.min(100, riskScore),
  };
}

export interface EquityMetrics {
  totalReturnPct: number;
  maxDrawdownPct: number;
  sharpeApprox: number;
}

export function computeEquityCurveMetrics(navSeries: number[]): EquityMetrics {
  if (navSeries.length < 2) {
    return { totalReturnPct: 0, maxDrawdownPct: 0, sharpeApprox: 0 };
  }
  const first = navSeries[0];
  const last = navSeries[navSeries.length - 1];
  const totalReturnPct = Number((((last - first) / first) * 100).toFixed(2));
  let peak = navSeries[0];
  let maxDd = 0;
  const returns: number[] = [];
  for (let i = 1; i < navSeries.length; i += 1) {
    const val = navSeries[i];
    if (val > peak) peak = val;
    const dd = (peak - val) / peak;
    if (dd > maxDd) maxDd = dd;
    returns.push((val - navSeries[i - 1]) / navSeries[i - 1]);
  }
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((acc, r) => acc + (r - mean) ** 2, 0) / returns.length;
  const std = Math.sqrt(variance);
  const sharpeApprox =
    std > 0 ? Number(((mean / std) * Math.sqrt(12)).toFixed(2)) : 0;
  return {
    totalReturnPct,
    maxDrawdownPct: Number((maxDd * 100).toFixed(2)),
    sharpeApprox,
  };
}

export function evaluateExamScore(
  answers: Record<string, string>,
  answerKey: Record<string, string>,
): { correct: number; total: number; pct: number; band: string } {
  const keys = Object.keys(answerKey);
  const total = keys.length;
  if (total === 0) return { correct: 0, total: 0, pct: 0, band: '0.0' };
  let correct = 0;
  for (const k of keys) {
    if (answers[k] === answerKey[k]) correct += 1;
  }
  const pct = Math.round((correct / total) * 100);
  const band = (4.0 + (correct / total) * 5.0).toFixed(1);
  return { correct, total, pct, band };
}

export type GateGrade = 'A' | 'B' | 'C' | 'F';

export function evaluateTaskGate(grade: GateGrade): {
  status: 'approved' | 'rework' | 'rejected';
  label: { 'zh-CN': string; en: string };
} {
  if (grade === 'A' || grade === 'B') {
    return {
      status: 'approved',
      label: { 'zh-CN': '门禁通过 · 可合入', en: 'Gate Passed · Mergeable' },
    };
  }
  if (grade === 'C') {
    return {
      status: 'rework',
      label: { 'zh-CN': '需补齐证据返工', en: 'Needs Evidence Rework' },
    };
  }
  return {
    status: 'rejected',
    label: { 'zh-CN': '门禁驳回', en: 'Gate Rejected' },
  };
}
