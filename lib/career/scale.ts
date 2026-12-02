import type { Role, YearMonth } from "@/lib/site/schema";

/** A time axis: `start` is 0%, `end` is 100%. `end` is the START of the first month after the last drawn month. */
export interface Axis {
  start: YearMonth;
  end: YearMonth;
}

/** First month every career axis starts on (0%). `monthIndex` counts from here. */
export const AXIS_START = "2019-01" satisfies YearMonth;

/**
 * The career graph's axis for a build month (R27): Jan 2019 (0%) to January of the year after
 * `now` (100%), so an ongoing role ending at `now` always fits and the timeline stays to scale in
 * any build year. `now = "2026-12"` gives `{ start: "2019-01", end: "2027-01" }` (96 months).
 * Pure. Consumers: `lib/career/views.ts` (bars and year ticks) and tests.
 */
export function axisFor(now: YearMonth): Axis {
  const year = Number(now.slice(0, 4));
  return { start: AXIS_START, end: `${year + 1}-01` as YearMonth }; // `${4 digits}-01` is valid by construction
}

/**
 * Month index of a `YearMonth` counted from `AXIS_START` (`"2019-01"` is 0). Pure; may be negative
 * or exceed the axis for months outside it. Consumers: `toPercent`, `barGeometry`, `lib/career/views.ts`.
 */
export function monthIndex(ym: YearMonth): number {
  const [year, month] = ym.split("-").map(Number);
  const [startYear, startMonth] = AXIS_START.split("-").map(Number);
  return (year - startYear) * 12 + (month - startMonth);
}

function axisMonths(axis: Axis): number {
  return monthIndex(axis.end) - monthIndex(axis.start);
}

/**
 * Position of a month's START as a percentage (0 to 100) of `axis`. `"now"` resolves to the `now`
 * argument, which the server page computes once at build time (never read a clock in a component).
 * Returns raw, unrounded numbers. Consumers: `lib/career/views.ts` (bars and ticks).
 */
export function toPercent(ym: YearMonth | "now", now: YearMonth, axis: Axis): number {
  const resolved = ym === "now" ? now : ym;
  return ((monthIndex(resolved) - monthIndex(axis.start)) / axisMonths(axis)) * 100;
}

/**
 * Bar geometry for a role on `axis`, as percentages (raw, unrounded). `left` is the start month's
 * position; `width` covers the end month inclusively. `leadAt` is present only when `role.leadFrom`
 * is set and is where the lead section begins as a percentage of the bar's OWN width. `end: "now"`
 * uses `now`. Consumers: `lib/career/views.ts`.
 */
export function barGeometry(
  role: Role,
  now: YearMonth,
  axis: Axis,
): { left: number; width: number; leadAt?: number } {
  const startIdx = monthIndex(role.start);
  const spanMonths = monthIndex(role.end === "now" ? now : role.end) + 1 - startIdx;
  const geometry = {
    left: toPercent(role.start, now, axis),
    width: (spanMonths / axisMonths(axis)) * 100,
  };
  if (role.leadFrom === undefined) return geometry;
  return { ...geometry, leadAt: ((monthIndex(role.leadFrom) - startIdx) / spanMonths) * 100 };
}

/**
 * Which side of a bar its label goes on: `"left"` when the bar starts past 40% of the axis (so the
 * label doesn't run off the right edge), else `"right"`. Consumers: `lib/career/views.ts`.
 */
export function labelSide(left: number): "left" | "right" {
  return left > 40 ? "left" : "right";
}
