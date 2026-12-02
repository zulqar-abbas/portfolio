import { describe, expect, it } from "vitest";
import { AXIS_START, axisFor, barGeometry, labelSide, monthIndex, toPercent } from "@/lib/career/scale";
import type { Role } from "@/lib/site/schema";

const dubizzle: Role = {
  id: "dubizzle",
  company: "Dubizzle Labs",
  title: "Engineer",
  start: "2020-09",
  end: "2022-02",
  kind: "build",
  walkedInto: "x",
  leftBehind: "y",
};

/** The axis a December 2026 build draws (96 months, Jan 2019 to Jan 2027). */
const AXIS_2026 = axisFor("2026-12");

describe("career scale", () => {
  // Catches: a 2026 build drawing a different axis than the approved Jan 2019 to Jan 2027 timeline.
  it("derives the 2026 axis as Jan 2019 to Jan 2027", () => {
    expect(AXIS_2026).toEqual({ start: "2019-01", end: "2027-01" });
  });

  // Catches: the timeline no longer being to scale (axis endpoints drifting off 0% / 100%).
  it("maps the axis start to 0 and the axis end to 100", () => {
    expect(monthIndex(AXIS_START)).toBe(0);
    expect(toPercent("2019-01", "2026-03", AXIS_2026)).toBe(0);
    expect(toPercent("2027-01", "2026-03", AXIS_2026)).toBeCloseTo(100, 2);
  });

  // Catches: an ongoing ("now") role resolving to the wrong month instead of the build-time `now`.
  it("resolves now to the supplied month", () => {
    expect(toPercent("now", "2023-01", AXIS_2026)).toBeCloseTo((48 / 96) * 100, 2);
  });

  // Catches: bars with the wrong left offset or an off-by-one width (end month not inclusive).
  it("places Dubizzle 2020-09 to 2022-02 at left 20.83, width 18.75", () => {
    const g = barGeometry(dubizzle, "2026-03", AXIS_2026);
    expect(g.left).toBeCloseTo(20.83, 2);
    expect(g.width).toBeCloseTo(18.75, 2);
    expect(g.leadAt).toBeUndefined();
  });

  // Catches: the lead section starting at the wrong point inside the bar, and "now" bars ignoring now.
  it("puts leadAt as a percentage of the bar's own width", () => {
    const role: Role = { ...dubizzle, start: "2021-01", end: "now", leadFrom: "2022-01" };
    const g = barGeometry(role, "2022-12", AXIS_2026);
    // start idx 24, end idx 47 -> 24 months wide; lead starts 12 months in -> 50%
    expect(g.width).toBeCloseTo((24 / 96) * 100, 2);
    expect(g.leadAt).toBeCloseTo(50, 2);
  });

  // Catches: labels placed on the wrong side, running off the right edge of the axis.
  it("puts labels on the left of bars past 40% and on the right otherwise", () => {
    expect(labelSide(44)).toBe("left");
    expect(labelSide(30)).toBe("right");
    expect(labelSide(40)).toBe("right");
  });
});
