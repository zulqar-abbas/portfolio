// @vitest-environment node
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadCaseStudies, pageSlugs } from "@/lib/content/caseStudies";

const fixture = (name: string) => path.resolve(__dirname, "../fixtures/work", name);

describe("case study content model", () => {
  // Catches: a broken case study (missing kicker) shipping half-empty instead of failing the build.
  it("throws naming the file and the field when kicker is missing", () => {
    expect(() => loadCaseStudies(fixture("missing-kicker"))).toThrow(/nokick\.mdx.*kicker/s);
  });

  // Catches: drafts (published: false) leaking onto the live site, or cards rendering out of order.
  it("sorts by order and omits unpublished entries", () => {
    const slugs = loadCaseStudies(fixture("valid")).map((c) => c.slug);
    expect(slugs).toEqual(["z-first", "m-second", "a-last"]);
  });

  // Catches: a card linking to a page that does not exist (hasPage false, or unpublished).
  it("pageSlugs lists only published entries with hasPage", () => {
    expect(pageSlugs(fixture("valid"))).toEqual(["m-second"]);
  });

  // Catches: a case study page (hasPage true) shipping without its lede.
  it("throws naming the file and lede when a hasPage study has no lede", () => {
    expect(() => loadCaseStudies(fixture("missing-lede"))).toThrow(/nolede\.mdx: lede/);
  });

  // Catches: a renamed file silently breaking links because slug no longer matches the filename.
  it("throws when slug differs from the filename", () => {
    expect(() => loadCaseStudies(fixture("slug-mismatch"))).toThrow(/actual-name\.mdx.*slug/s);
  });

  // Catches: two studies sharing an order value giving an unstable card sequence.
  it("throws naming both files when order is duplicated", () => {
    expect(() => loadCaseStudies(fixture("dup-order"))).toThrow(/one\.mdx.*two\.mdx|two\.mdx.*one\.mdx/s);
  });
});
