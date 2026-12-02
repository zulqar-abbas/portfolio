import type { Role, Site, YearMonth } from "@/lib/site/schema";
import { type Axis, axisFor, barGeometry, toPercent } from "./scale";

/**
 * One drawn bar on a row's track, in percent of the axis (rounded to 2 decimals). `kind` picks the style:
 * `lead` filled, `build` outlined, `own` dashed. A build role with `leadFrom` yields two segments.
 */
export interface BarSegment {
  kind: Role["kind"];
  left: number;
  width: number;
}

/** One expandable career row (`components/career/CareerRow.tsx`). */
export interface CareerRowView {
  id: string;
  company: string;
  title: string;
  flag?: string;
  /** Date span such as `"Feb 2026 – now"`, or `"2019 – Aug 2020"` when the start month is unknown. */
  range: string;
  walkedInto: string;
  leftBehind: string;
  /** Server-rendered `open` state: true only for `site.career.defaultRoleId`. */
  open: boolean;
  bars: BarSegment[];
}

/** One year tick on the axis: the year and its position in percent. */
export interface AxisTick {
  year: number;
  left: number;
}

/** Everything the career section renders: rows newest first, and the axis ticks. */
export interface CareerViews {
  rows: CareerRowView[];
  ticks: AxisTick[];
}

/** Typographic separator for date spans (punctuation, not copy). */
const RANGE_SEPARATOR = " – ";

const round2 = (n: number): number => Math.round(n * 100) / 100;

function splitYm(ym: YearMonth): { year: number; month: number } {
  const [year, month] = ym.split("-").map(Number);
  return { year, month };
}

/**
 * `"2026-02"` → `"Feb 2026"`, using the 12 month names from `site.labels.career.months`.
 * Pure and deterministic (no Intl or clock). Consumer: `buildCareerViews`.
 */
export function formatMonth(ym: YearMonth, months: readonly string[]): string {
  const { year, month } = splitYm(ym);
  return `${months[month - 1]} ${year}`;
}

/**
 * Bar segments for a role, from `barGeometry` (the scale math). A role with `leadFrom` splits at the lead
 * point: the part before keeps the role's own kind, the part after is `lead`.
 */
function bars(role: Role, now: YearMonth, axis: Axis): BarSegment[] {
  const g = barGeometry(role, now, axis);
  if (g.leadAt === undefined) return [{ kind: role.kind, left: round2(g.left), width: round2(g.width) }];
  const before = (g.width * g.leadAt) / 100;
  return [
    { kind: role.kind, left: round2(g.left), width: round2(before) },
    { kind: "lead", left: round2(g.left + before), width: round2(g.width - before) },
  ];
}

function range(role: Role, months: readonly string[], nowLabel: string): string {
  const start = role.startPrecision === "year" ? String(splitYm(role.start).year) : formatMonth(role.start, months);
  const end = role.end === "now" ? nowLabel : formatMonth(role.end, months);
  return `${start}${RANGE_SEPARATOR}${end}`;
}

/**
 * Builds the career section's view model from validated site data and the build-time `now` (R8; never
 * read a clock here). Rows are newest first (by start month, descending; ties keep data order), the
 * default role (`site.career.defaultRoleId`) is the only `open` row. The axis is `axisFor(now)` (Jan 2019
 * to January after `now`, R27); bar geometry comes from `barGeometry`, and ticks run over the same axis.
 * Percentages are rounded to 2 decimals so the server HTML stays small. Pure.
 * Consumers: `components/career/CareerSection.tsx`, tests.
 */
export function buildCareerViews(site: Site, now: YearMonth): CareerViews {
  const { months, now: nowLabel } = site.labels.career;
  const axis = axisFor(now);
  const newestFirst = [...site.roles].sort((a, b) => (a.start === b.start ? 0 : a.start < b.start ? 1 : -1));
  const rows = newestFirst.map(
    (role): CareerRowView => ({
      id: role.id,
      company: role.company,
      title: role.title,
      ...(role.flag === undefined ? {} : { flag: role.flag }),
      range: range(role, months, nowLabel),
      walkedInto: role.walkedInto,
      leftBehind: role.leftBehind,
      open: role.id === site.career.defaultRoleId,
      bars: bars(role, now, axis),
    }),
  );
  const firstYear = splitYm(axis.start).year;
  const lastYear = splitYm(axis.end).year;
  const ticks = Array.from({ length: lastYear - firstYear + 1 }, (_, i): AxisTick => {
    const year = firstYear + i;
    return { year, left: round2(toPercent(`${year}-01`, now, axis)) };
  });
  return { rows, ticks };
}
