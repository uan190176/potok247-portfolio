import type { ColumnSchedule } from "./api";

/** Candidate starts, before service/duration selection; the server checks the full booking. */
export function bookingStartSuggestions(
  startMin: number,
  stepMin: number,
  schedule?: ColumnSchedule | null,
): number[] {
  if (schedule?.is_working === false ||
      (schedule?.day_kind && !["working", "resource"].includes(schedule.day_kind))) return [];
  const step = Math.max(1, Math.trunc(stepMin) || 5);
  const first = Math.max(0, startMin, schedule?.start_min ?? 0);
  const end = Math.min(24 * 60, schedule?.end_min ?? 24 * 60);
  const result: number[] = [];
  for (let min = Math.ceil(first / step) * step; min < end && result.length < 3; min += step) {
    if (!(schedule?.breaks || []).some((b) => min >= b.start && min < b.end)) result.push(min);
  }
  return result;
}
