// @vitest-environment node
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SCRIPT = path.resolve(__dirname, "../../scripts/check-drafts.mjs");

/** Runs the gate against the real repo with `CONTEXT` set to `context` (or removed when undefined). */
function run(context: string | undefined) {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.CONTEXT;
  if (context !== undefined) env.CONTEXT = context;
  return spawnSync(process.execPath, [SCRIPT], { env, encoding: "utf8" });
}

describe("scripts/check-drafts.mjs", () => {
  // Catches: placeholder copy shipping to the live site (production build not blocked while drafts remain),
  // and the gate wrongly blocking local builds and deploy previews.
  it("fails a production build while drafts remain, listing them, and passes any other context", () => {
    const prod = run("production");
    expect(prod.status).toBe(1);
    expect(prod.stderr).toContain("lib/site/data.ts");
    expect(prod.stderr).toContain("site.draft is true");
    expect(prod.stderr).toContain("content/work/engine.mdx");
    expect(prod.stderr).toContain("[Placeholder");

    expect(run(undefined).status).toBe(0);
    expect(run("deploy-preview").status).toBe(0);
  });
});
