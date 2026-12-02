import type { Role, Site, YearMonth } from "@/lib/site/schema";
import { type Axis, axisFor, barGeometry, labelSide, toPercent } from "./scale";

/** Bar position on the axis, in percent (rounded to 2 decimals). `leadAt` is % of the bar's own width. */
export interface BarView {
  left: number;
  width: number;
  leadAt?: number;
}

/** One row of the desktop career graph (`components/career/CareerGraph.tsx`). */
export interface GraphRowView extends BarView {
  id: string;
  company: string;
  title: string;
  kind: Role["kind"];
  flag?: string;
  /** Label sits left of the bar when the bar starts late on the axis (see `labelSide`). */
  side: "left" | "right";
  /** Ongoing role: the bar gets the "continues" arrow. */
  ongoing: boolean;
}

/** One row of the phone career list (`components/career/CareerList.tsx`). */
export interface ListRowView extends BarView {
  id: string;
  company: string;
  title: string;
  kind: Role["kind"];
  /** Year span such as `"2023–2025"`, `"2026–now"`, or `"2025"` when it starts and ends in one year. */
  years: string;
}

/** Detail-card content for one role (`components/career/RoleDetail.tsx`). */
export interface DetailView {
  id: string;
  company: string;
  title: string;
  /** Month span such as `"Feb 2026 – now"`. */
  range: string;
  walkedInto: string;
  leftBehind: string;
}

/** One year tick on the axis: the year and its position in percent. */
export interface AxisTick {
  year: number;
  left: number;
}

/** All slim, serialisable props the career section passes to its client children. */
export interface CareerViews {
  graph: GraphRowView[];
  list: ListRowView[];
  details: DetailView[];
  ticks: AxisTick[];
}

/** Typographic separators for date spans (punctuation, not copy). */
const MONTH_RANGE_SEPARATOR = " – ";
const YEAR_RANGE_SEPARATOR = "–";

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

function bar(role: Role, now: YearMonth, axis: Axis): BarView {
  const g = barGeometry(role, now, axis);
  const base = { left: round2(g.left), width: round2(g.width) };
  return g.leadAt === undefined ? base : { ...base, leadAt: round2(g.leadAt) };
}

function yearSpan(role: Role, nowLabel: string): string {
  const startYear = String(splitYm(role.start).year);
  const endYear = role.end === "now" ? nowLabel : String(splitYm(role.end).year);
  return startYear === endYear ? startYear : `${startYear}${YEAR_RANGE_SEPARATOR}${endYear}`;
}

function monthSpan(role: Role, months: readonly string[], nowLabel: string): string {
  const end = role.end === "now" ? nowLabel : formatMonth(role.end, months);
  return `${formatMonth(role.start, months)}${MONTH_RANGE_SEPARATOR}${end}`;
}

/**
 * Builds every view model the career section renders, from validated site data and the build-time
 * `now` (R8; never read a clock here). The axis is `axisFor(now)` (Jan 2019 to January after `now`,
 * R27), and the year ticks run over that same axis. Geometry comes from `barGeometry` / `labelSide`; percentages
 * are rounded to 2 decimals so server HTML stays small and hydration-stable. Role order is kept
 * (data order = top to bottom). Pure. Consumer: `components/career/CareerSection.tsx`.
 */
export function buildCareerViews(site: Site, now: YearMonth): CareerViews {
  const { months, now: nowLabel } = site.labels.career;
  const axis = axisFor(now);
  const graph = site.roles.map((role): GraphRowView => {
    const b = bar(role, now, axis);
    return {
      ...b,
      id: role.id,
      company: role.company,
      title: role.title,
      kind: role.kind,
      ...(role.flag === undefined ? {} : { flag: role.flag }),
      side: labelSide(b.left),
      ongoing: role.end === "now",
    };
  });
  const list = site.roles.map(
    (role): ListRowView => ({
      ...bar(role, now, axis),
      id: role.id,
      company: role.company,
      title: role.title,
      kind: role.kind,
      years: yearSpan(role, nowLabel),
    }),
  );
  const details = site.roles.map(
    (role): DetailView => ({
      id: role.id,
      company: role.company,
      title: role.title,
      range: monthSpan(role, months, nowLabel),
      walkedInto: role.walkedInto,
      leftBehind: role.leftBehind,
    }),
  );
  const firstYear = splitYm(axis.start).year;
  const lastYear = splitYm(axis.end).year;
  const ticks = Array.from({ length: lastYear - firstYear + 1 }, (_, i): AxisTick => {
    const year = firstYear + i;
    return { year, left: round2(toPercent(`${year}-01`, now, axis)) };
  });
  return { graph, list, details, ticks };
}

/** One skill chip: name, matching role ids, receipt, and the "Used at" names joined for display. */
export interface SkillView {
  name: string;
  roleIds: string[];
  receipt: string;
  /** Display names of the roles (`companyShort ?? company`), joined with " · ". */
  usedAt: string;
}

/** A named group of skill chips. */
export interface SkillGroupView {
  name: string;
  skills: SkillView[];
}

const USED_AT_SEPARATOR = " · ";

/**
 * Builds the skills section's chip groups from site data. "Used at" names follow the skill's
 * `roles` order and use `companyShort ?? company`; unknown ids are skipped (the data test
 * `tests/site/data.test.ts` already fails the build on them). Pure.
 * Consumer: `components/skills/SkillsSection.tsx`.
 */
export function buildSkillViews(site: Site): SkillGroupView[] {
  const names = new Map(site.roles.map((r) => [r.id, r.companyShort ?? r.company]));
  return site.skillGroups.map((group) => ({
    name: group.name,
    skills: group.skills.map((skill) => ({
      name: skill.name,
      roleIds: [...skill.roles],
      receipt: skill.receipt,
      usedAt: skill.roles.flatMap((id) => names.get(id) ?? []).join(USED_AT_SEPARATOR),
    })),
  }));
}
