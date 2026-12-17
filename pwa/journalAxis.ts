import type { Column, Journal } from "./api";

/** API axis supplies the effective salon/staff window, including out-of-schedule cards. */
export function journalAxisBounds(
  journal: Pick<Journal, "axis_start" | "axis_end"> | null,
  columns: Column[],
  scale: 5 | 10 | 15,
): { start: number; end: number } {
  let earliest = journal?.axis_start ?? 9 * 60;
  let latest = journal?.axis_end ?? 21 * 60;
  for (const col of columns) {
    const schedule = col.schedule;
    if (col.kind !== "resource" && schedule?.day_kind !== "resource" && schedule?.is_working) {
      if (typeof schedule.start_min === "number") earliest = Math.min(earliest, schedule.start_min);
    }
    for (const card of col.cards || []) {
      earliest = Math.min(earliest, card.start_min);
      latest = Math.max(latest, card.end_min);
    }
  }
  const pad = 3 * scale;
  const start = Math.max(0, Math.floor((earliest - pad) / scale) * scale);
  const end = Math.ceil((latest + pad) / scale) * scale;
  return { start, end: Math.max(end, start + 60) };
}
