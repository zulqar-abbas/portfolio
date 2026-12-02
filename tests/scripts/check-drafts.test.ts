// @vitest-environment node
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SCRIPT = path.resolve(__dirname, "../../scripts/check-drafts.mjs");
const FIXTURES = path.resolve(__dirname, "../fixtures/drafts");

/** Runs the gate against `root` (omitted = the real repo) with `CONTEXT` set to `context` (or removed when undefined). */
function run(context: string | undefined, root?: string) {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.CONTEXT;
  if (context !== undefined) env.CONTEXT = context;
  return spawnSync(process.execPath, root ? [SCRIPT, root] : [SCRIPT], { env, encoding: "utf8" });
}

describe("scripts/check-drafts.mjs", () => {
  // Catches: draft copy (site.draft, frontmatter draft, [Placeholder) shipping to the live site because the
  // production gate stopped detecting one of them or stopped naming the file that blocks.
  it("fails a production build on a draft root and names every draft file", () => {
    const res = run("production", path.join(FIXTURES, "draft"));
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("lib/site/data.ts:3: site.draft is true");
    expect(res.stderr).toContain("content/work/x.mdx:4: frontmatter draft is true");
    expect(res.stderr).toContain("content/work/x.mdx:7: [Placeholder: pending workshop]");
  });

  // Catches: the gate blocking a finished site (false positive on approved copy).
  it("passes a production build on a clean root", () => {
    const res = run("production", path.join(FIXTURES, "clean"));
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("no draft copy found");
  });

  // Catches: the gate wrongly blocking local builds and deploy previews while drafts remain.
  it("passes any non-production context even on a draft root", () => {
    const draft = path.join(FIXTURES, "draft");
    expect(run(undefined, draft).status).toBe(0);
    expect(run("deploy-preview", draft).status).toBe(0);
  });

  // Catches: the placeholder check being case-sensitive, so "[placeholder" slips past the production gate.
  it("matches the placeholder marker case-insensitively", () => {
    const res = run("production", path.join(FIXTURES, "lowercase"));
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("content/work/x.mdx:6: [placeholder: later]");
  });

  // Catches: placeholder copy in a lib/site module other than data.ts (labels, animations) shipping because the
  // gate only read data.ts.
  it("scans every lib/site module, not only data.ts", () => {
    const res = run("production", path.join(FIXTURES, "other-module"));
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('lib/site/labels.ts:4: cta: "[Placeholder: pending workshop]",');
  });

  // Catches: the gate refusing to run when `CONTEXT` is unset against the real repo (local `npm run build`).
  // True whatever copy is approved, because non-production contexts never read the files.
  it("skips on the real repo outside production", () => {
    expect(run(undefined).status).toBe(0);
  });
});
