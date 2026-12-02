import type { Role, YearMonth } from "@/lib/site/schema";

/**
 * The career graph's time axis: Jan 2019 (0%) to Jan 2027 (100%), 96 months. `end` is the START of
 * the first month after the last drawn month. Consumers: Task 6 career graph (axis ticks, bars).
 */
export const AXIS = { start: "2019-01", end: "2027-01" } as const satisfies {
  start: YearMonth;
  end: YearMonth;
};

/**
 * Month index of a `YearMonth` counted from `AXIS.start` (`"2019-01"` is 0). Pure; may be negative
 * or exceed the axis for months outside it. Consumers: `toPercent`, `barGeometry`, Task 6 ticks.
 */
export function monthIndex(ym: YearMonth): number {
  const [year, month] = ym.split("-").map(Number);
  const [startYear, startMonth] = AXIS.start.split("-").map(Number);
  return (year - startYear) * 12 + (month - startMonth);
}

const AXIS_MONTHS = monthIndex(AXIS.end);

/**
 * Position of a month's START as a percentage (0 to 100) of the axis. `"now"` resolves to the `now`
 * argument, which the server page computes once at build time (never read a clock in a component).
 * Returns raw, unrounded numbers. Consumers: Task 6 career graph.
 */
export function toPercent(ym: YearMonth | "now", now: YearMonth): number {
  const resolved = ym === "now" ? now : ym;
  return (monthIndex(resolved) / AXIS_MONTHS) * 100;
}

/**
 * Bar geometry for a role, as percentages (raw, unrounded). `left` is the start month's position;
 * `width` covers the end month inclusively. `leadAt` is present only when `role.leadFrom` is set and
 * is where the lead section begins as a percentage of the bar's OWN width. `end: "now"` uses `now`.
 * Consumers: Task 6 career graph bars.
 */
export function barGeometry(
  role: Role,
  now: YearMonth,
): { left: number; width: number; leadAt?: number } {
  const startIdx = monthIndex(role.start);
  const spanMonths = monthIndex(role.end === "now" ? now : role.end) + 1 - startIdx;
  const geometry = {
    left: toPercent(role.start, now),
    width: (spanMonths / AXIS_MONTHS) * 100,
  };
  if (role.leadFrom === undefined) return geometry;
  return { ...geometry, leadAt: ((monthIndex(role.leadFrom) - startIdx) / spanMonths) * 100 };
}

/**
 * Which side of a bar its label goes on: `"left"` when the bar starts past 40% of the axis (so the
 * label doesn't run off the right edge), else `"right"`. Consumers: Task 6 career graph.
 */
export function labelSide(left: number): "left" | "right" {
  return left > 40 ? "left" : "right";
}
