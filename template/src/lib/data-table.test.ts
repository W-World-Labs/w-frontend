import { describe, expect, it } from 'vitest';
import {
  computeVirtualWindow,
  serializeCsv,
  serializeJson,
  sortRows,
} from './data-table';

describe('data-table utilities', () => {
  it('computes bounded virtual windows and spacer paddings', () => {
    const win = computeVirtualWindow(200, 36, 360, 720, 3);
    expect(win.startIndex).toBe(17);
    expect(win.endIndex).toBe(33);
    expect(win.topPadding).toBe(17 * 36);
    expect(win.bottomPadding).toBe((200 - 33) * 36);
  });

  it('handles empty datasets safely', () => {
    expect(computeVirtualWindow(0, 36, 360, 100)).toEqual({
      startIndex: 0,
      endIndex: 0,
      topPadding: 0,
      bottomPadding: 0,
    });
  });

  it('sorts numeric and string columns stably without mutating input', () => {
    const rows = [
      { id: 'svc-10', p99: 42 },
      { id: 'svc-2', p99: 18 },
      { id: 'svc-1', p99: 29 },
    ];
    expect(sortRows(rows, 'p99', 'asc').map((r) => r.p99)).toEqual([
      18, 29, 42,
    ]);
    expect(sortRows(rows, 'id', 'asc').map((r) => r.id)).toEqual([
      'svc-1',
      'svc-2',
      'svc-10',
    ]);
    expect(rows[0].id).toBe('svc-10');
  });

  it('serializes CSV with RFC 4180 quoting and formula neutralization', () => {
    const rows = [
      { host: 'a.example.invalid', note: 'ok, "fast"', formula: '=SUM(A1)' },
    ];
    const csv = serializeCsv(rows, [
      { key: 'host', label: 'Host' },
      { key: 'note', label: 'Note' },
      { key: 'formula', label: 'Formula' },
    ]);
    expect(csv).toBe(
      `Host,Note,Formula\r\na.example.invalid,"ok, ""fast""",'=SUM(A1)`,
    );
  });

  it('serializes only visible columns to JSON', () => {
    const rows = [{ host: 'a.example.invalid', p99: 21, hidden: 'skip' }];
    const json = JSON.parse(
      serializeJson(rows, [{ key: 'host' }, { key: 'p99' }]),
    ) as Record<string, unknown>[];
    expect(json).toEqual([{ host: 'a.example.invalid', p99: 21 }]);
  });
});
