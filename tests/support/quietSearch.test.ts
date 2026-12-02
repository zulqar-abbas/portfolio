import { describe, expect, it } from "vitest";
import { findJobSearchPhrases } from "./quietSearch";

describe("findJobSearchPhrases", () => {
  // Catches: the guard missing a real job-search phrase (wrong case, or the phrase dropped from the list).
  it("reports 'Open to new roles'", () => {
    expect(findJobSearchPhrases("Open to new roles")).toEqual(["open to new roles"]);
  });

  // Catches: the guard blocking approved copy about hiring others.
  it("reports nothing for 'a hiring and onboarding process'", () => {
    expect(findJobSearchPhrases("Architecture calls, and a hiring and onboarding process.")).toEqual([]);
  });
});
