import { describe, expect, it } from "vitest";
import { currentYearMonth } from "@/lib/career/now";

describe("currentYearMonth", () => {
  // Catches: a "now" bar drawn past the end of the timeline in a later year.
  it("clamps to the month before the axis end and passes earlier dates through", () => {
    expect(currentYearMonth(new Date("2030-05-10T00:00:00Z"))).toBe("2026-12");
    expect(currentYearMonth(new Date("2026-03-15T00:00:00Z"))).toBe("2026-03");
  });
});
