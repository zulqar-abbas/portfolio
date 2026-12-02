import { describe, expect, it } from "vitest";
import { currentYearMonth } from "@/lib/career/now";
import { buildCareerViews } from "@/lib/career/views";
import { site } from "@/lib/site/data";

// Replaces the old clamp test, which asserted the defect (R27): a 2027 build froze "now" at 2026-12.
describe("currentYearMonth and the derived axis", () => {
  // Catches: bars frozen at Dec 2026 while labelled "now" in a later build year.
  it("returns the real build month in 2027 and draws a now role to scale on an axis ending 2028-01", () => {
    const now = currentYearMonth(new Date("2027-03-15T00:00:00Z"));
    expect(now).toBe("2027-03");

    const views = buildCareerViews(site, now);
    const ongoing = site.roles.find((r) => r.end === "now");
    if (ongoing === undefined) throw new Error("fixture: site data has no ongoing role");
    const bar = views.rows.find((r) => r.id === ongoing.id)?.bars.at(-1);
    if (bar === undefined) throw new Error("ongoing role missing from the career rows");
    // Axis Jan 2019 to Jan 2028 is 108 months; the bar ends after Mar 2027 (month index 98, inclusive).
    expect(bar.left + bar.width).toBeCloseTo((99 / 108) * 100, 1);
    expect(bar.left + bar.width).toBeLessThanOrEqual(100);
    expect(views.ticks.at(-1)).toEqual({ year: 2028, left: 100 });
  });
});
