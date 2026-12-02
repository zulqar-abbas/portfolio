import type { YearMonth } from "@/lib/site/schema";
import { AXIS, monthIndex } from "./scale";

function format(year: number, month: number): YearMonth {
  return `${year}-${String(month).padStart(2, "0")}` as YearMonth; // zero-padded, valid by construction
}

/**
 * The current month (UTC) as a `YearMonth`, clamped to at most one month before `AXIS.end` so an
 * ongoing role's bar can never overflow the timeline. Called once at build time from the server page
 * and passed down as a prop (R8); components must not call it. Pass `date` in tests.
 * Consumers: the home page (Task 6/10), `barGeometry` via the `now` argument.
 */
export function currentYearMonth(date: Date = new Date()): YearMonth {
  const current = format(date.getUTCFullYear(), date.getUTCMonth() + 1);
  const lastIdx = monthIndex(AXIS.end) - 1;
  if (monthIndex(current) <= lastIdx) return current;
  const [endYear, endMonth] = AXIS.end.split("-").map(Number);
  return endMonth === 1 ? format(endYear - 1, 12) : format(endYear, endMonth - 1);
}
