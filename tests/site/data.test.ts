// @vitest-environment node
import { describe, expect, it } from "vitest";
import { site } from "@/lib/site/data";
import { siteSchema } from "@/lib/site/schema";

/** Collects every string in a JSON-like value with its path, so a failure names where it is. */
function collectStrings(value: unknown, path: string, out: Array<[string, string]> = []): Array<[string, string]> {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => collectStrings(v, `${path}[${i}]`, out));
  else if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) collectStrings(v, `${path}.${k}`, out);
  }
  return out;
}

describe("site facts", () => {
  // Catches: a skill that highlights nothing because it names a role id that does not exist.
  it("every skill.roles id exists in roles", () => {
    const ids = new Set(site.roles.map((r) => r.id));
    const unknown = site.skillGroups.flatMap((g) =>
      g.skills.flatMap((s) => s.roles.filter((id) => !ids.has(id)).map((id) => `${s.name}: ${id}`)),
    );
    expect(unknown).toEqual([]);
  });

  // Catches: a bar drawn backwards, or a lead marker outside its bar.
  it("every role has start <= end and leadFrom inside the role", () => {
    const bad = site.roles
      .filter((r) => {
        // YearMonth strings are zero-padded, so lexical order is chronological order.
        if (r.end !== "now" && r.start > r.end) return true;
        if (r.leadFrom === undefined) return false;
        return r.leadFrom < r.start || (r.end !== "now" && r.leadFrom > r.end);
      })
      .map((r) => r.id);
    expect(bad).toEqual([]);
  });

  // Catches: a copy rule broken in data (em dash, or the word Tencent) in any string, however nested.
  it("no string anywhere in site contains an em dash or Tencent", () => {
    const offenders = collectStrings(site, "site")
      .filter(([, s]) => s.includes("—") || /tencent/i.test(s))
      .map(([p]) => p);
    expect(offenders).toEqual([]);
  });

  // Catches: a duplicate role id silently breaking the career-graph lookup
  it("siteSchema rejects two roles sharing an id", () => {
    const [first, ...rest] = site.roles;
    const result = siteSchema.safeParse({ ...site, roles: [first, { ...first }, ...rest] });
    expect(result.success).toBe(false);
  });
});
