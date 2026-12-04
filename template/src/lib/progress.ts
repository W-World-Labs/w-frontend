export function getChecklistProgress(completed: number, total: number): number {
  if (!Number.isFinite(completed) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }

  return Math.round((Math.min(Math.max(completed, 0), total) / total) * 100);
}
