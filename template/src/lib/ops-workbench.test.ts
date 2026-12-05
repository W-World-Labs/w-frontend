import { describe, expect, it } from 'vitest';
import {
  applyReadOnlySqlQuery,
  buildSparklinePoints,
  computeMultipartProgress,
  filterDuplicateGroups,
  paginateRows,
  validateReadOnlySql,
} from './ops-workbench';

describe('ops-workbench utilities', () => {
  it('enforces read-only SQL and allows quoted literals containing keywords or semicolons', () => {
    expect(
      validateReadOnlySql('SELECT id, host FROM gpu_jobs LIMIT 20;'),
    ).toEqual({ ok: true });
    expect(
      validateReadOnlySql(
        "SELECT id FROM gpu_jobs WHERE note = 'update; delete'",
      ),
    ).toEqual({ ok: true });
    expect(validateReadOnlySql('WITH t AS (SELECT 1) SELECT * FROM t')).toEqual(
      {
        ok: true,
      },
    );
    expect(validateReadOnlySql('   ')).toEqual({ ok: false, reason: 'empty' });
    expect(validateReadOnlySql('DELETE FROM gpu_jobs WHERE id = 1')).toEqual({
      ok: false,
      reason: 'mutating',
    });
    expect(validateReadOnlySql('SELECT 1; DROP TABLE audit_logs;')).toEqual({
      ok: false,
      reason: 'multi_statement',
    });
  });

  it('applies WHERE, ORDER BY, and LIMIT clauses to synthetic SQL rows', () => {
    const rows = [
      {
        id: 'job-101',
        cluster: 'ap.example.invalid',
        gpuHours: 2.0,
        status: 'queued',
      },
      {
        id: 'job-102',
        cluster: 'eu.example.invalid',
        gpuHours: 5.5,
        status: 'completed',
      },
      {
        id: 'job-103',
        cluster: 'ap.example.invalid',
        gpuHours: 1.2,
        status: 'completed',
      },
    ];
    const res = applyReadOnlySqlQuery(
      rows,
      "SELECT * FROM gpu_jobs WHERE status = 'completed' ORDER BY gpu_hours DESC LIMIT 1;",
    );
    expect(res.map((r) => r.id)).toEqual(['job-102']);
  });

  it('paginates rows safely across boundary pages', () => {
    const items = [1, 2, 3, 4, 5];
    expect(paginateRows(items, 1, 2)).toEqual({
      items: [1, 2],
      page: 1,
      pageSize: 2,
      totalCount: 5,
      totalPages: 3,
    });
    expect(paginateRows(items, 99, 2).page).toBe(3);
    expect(paginateRows(items, 0, 2).page).toBe(1);
    expect(paginateRows([], 1, 10)).toEqual({
      items: [],
      page: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
    });
  });

  it('computes multipart upload progress and failed part counts', () => {
    const res = computeMultipartProgress([
      { partNumber: 1, sizeBytes: 100, uploadedBytes: 100, status: 'done' },
      { partNumber: 2, sizeBytes: 100, uploadedBytes: 50, status: 'uploading' },
      { partNumber: 3, sizeBytes: 100, uploadedBytes: 0, status: 'failed' },
    ]);
    expect(res).toEqual({
      completedBytes: 150,
      totalBytes: 300,
      percent: 50,
      failedParts: 1,
      doneParts: 1,
    });
  });

  it('builds valid SVG sparkline coordinates', () => {
    const pts = buildSparklinePoints([10, 50, 30], 100, 40, 4);
    expect(pts.split(' ')).toHaveLength(3);
    expect(buildSparklinePoints([], 100, 40)).toBe('');
  });

  it('filters image duplicate groups by minimum similarity threshold', () => {
    const groups = [
      {
        id: 'g1',
        similarityPct: 97,
        hash: 'a1b2',
        primaryName: 'a.png',
        duplicateName: 'a-copy.png',
        resolution: 'pending' as const,
      },
      {
        id: 'g2',
        similarityPct: 81,
        hash: 'c3d4',
        primaryName: 'b.png',
        duplicateName: 'b-crop.png',
        resolution: 'pending' as const,
      },
    ];
    expect(filterDuplicateGroups(groups, 90).map((g) => g.id)).toEqual(['g1']);
    expect(filterDuplicateGroups(groups, 99)).toEqual([]);
  });
});
