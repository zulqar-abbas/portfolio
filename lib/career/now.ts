import type { YearMonth } from "@/lib/site/schema";

/**
 * The current month (UTC) of `date` as a zero-padded `YearMonth`. No clamping: the career axis is
 * derived from this month (`axisFor` in `./scale`), so an ongoing role always fits (R27). Called once
 * at build time from the server page and passed down as a prop (R8); components must not call it.
 * Pass `date` in tests. Consumers: `app/page.tsx`, then `buildCareerViews` via the `now` argument.
 */
export function currentYearMonth(date: Date = new Date()): YearMonth {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}` as YearMonth; // zero-padded, valid by construction
}
