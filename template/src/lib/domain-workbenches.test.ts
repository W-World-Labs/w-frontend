import { describe, expect, it } from 'vitest';
import {
  computeEquityCurveMetrics,
  computeSecurityRiskSummary,
  evaluateExamScore,
  evaluateTaskGate,
  filterModulesByDomainAndQuery,
  filterResearchItems,
  type DomainModuleMeta,
  type ResearchItem,
  type SecurityConnection,
} from './domain-workbenches';

describe('domain-workbenches utilities', () => {
  it('filters modules by roadmap domain and bilingual query', () => {
    const items: DomainModuleMeta[] = [
      {
        id: 'research',
        idx: '25',
        domain: 'research',
        label: { 'zh-CN': '科研与专利检索', en: 'Research & Patent' },
      },
      {
        id: 'security',
        idx: '26',
        domain: 'security',
        label: { 'zh-CN': '安全感知回放', en: 'Security Replay' },
      },
    ];
    expect(filterModulesByDomainAndQuery(items, 'research', '')).toHaveLength(
      1,
    );
    expect(filterModulesByDomainAndQuery(items, 'all', '回放')[0].id).toBe(
      'security',
    );
    expect(filterModulesByDomainAndQuery(items, 'all', 'patent')[0].id).toBe(
      'research',
    );
  });

  it('filters research items by kind, impact factor, and query', () => {
    const rows: ResearchItem[] = [
      {
        id: 'p1',
        kind: 'paper',
        title: 'Sparse Attention Kernels',
        venue: 'JMLR',
        year: 2026,
        impactFactor: 8.4,
        citations: 120,
        familyCount: 1,
        excerpt: 'Synthetic benchmark study.',
      },
      {
        id: 'pat1',
        kind: 'patent',
        title: 'Zero-Copy Tensor Routing',
        venue: 'US-0000-INV',
        year: 2025,
        impactFactor: 4.1,
        citations: 18,
        familyCount: 5,
        excerpt: 'Claim 1 covers hardware ring buffer.',
        claims: ['Claim 3a · Frustum Prefetch'],
      },
    ];
    expect(filterResearchItems(rows, '', 'patent', 0)).toHaveLength(1);
    expect(filterResearchItems(rows, '', 'all', 6)).toHaveLength(1);
    expect(filterResearchItems(rows, 'ring buffer', 'all', 0)[0].id).toBe(
      'pat1',
    );
    expect(filterResearchItems(rows, 'Frustum Prefetch', 'all', 0)[0].id).toBe(
      'pat1',
    );
  });

  it('recomputes security risk score from replay step, rules, and isolation', () => {
    const conns: SecurityConnection[] = [
      {
        id: 'c1',
        host: 'gw.example.invalid',
        process: 'sshd',
        dest: 'ext-1.example.invalid',
        severity: 'high',
        mitigatedByRule: 'r-dlp',
        minStep: 0,
      },
      {
        id: 'c2',
        host: 'db.example.invalid',
        process: 'curl',
        dest: 'ext-2.example.invalid',
        severity: 'medium',
        mitigatedByRule: 'r-mtls',
        minStep: 2,
      },
    ];
    const unmitigated = computeSecurityRiskSummary(
      conns,
      2,
      new Set(),
      new Set(),
    );
    expect(unmitigated.activeCount).toBe(2);
    expect(unmitigated.riskScore).toBe(53);

    const mitigated = computeSecurityRiskSummary(
      conns,
      2,
      new Set(['r-dlp']),
      new Set(['c2']),
    );
    expect(mitigated.blockedCount).toBe(2);
    expect(mitigated.riskScore).toBe(0);
  });

  it('computes total return, max drawdown, and Sharpe approximation', () => {
    const metrics = computeEquityCurveMetrics([100, 110, 99, 115, 120]);
    expect(metrics.totalReturnPct).toBe(20);
    expect(metrics.maxDrawdownPct).toBe(10);
    expect(metrics.sharpeApprox).toBeGreaterThan(0);
  });

  it('evaluates CBT exam score and A/B/C/F review gates', () => {
    const score = evaluateExamScore(
      { q1: 'A', q2: 'C', q3: 'B' },
      { q1: 'A', q2: 'B', q3: 'B' },
    );
    expect(score.correct).toBe(2);
    expect(score.pct).toBe(67);
    expect(evaluateTaskGate('A').status).toBe('approved');
    expect(evaluateTaskGate('C').status).toBe('rework');
    expect(evaluateTaskGate('F').status).toBe('rejected');
  });
});
