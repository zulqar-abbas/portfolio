// Draft-copy gate (R28). Runs before `next build` (see the "build" script in package.json).
// Only when CONTEXT=production (Netlify's production deploy context) it fails with exit 1 and lists
// every hit: `draft: true` in lib/site/data.ts (site.draft), `draft: true` in any content/work/*.mdx
// frontmatter, or the text "[Placeholder" (any letter case) anywhere in any lib/site/*.ts module (data,
// labels, animations, ...) or content/work/*.mdx. In every other context (deploy previews, branch deploys,
// local and CI builds) it prints one line and exits 0.
// Usage: `node scripts/check-drafts.mjs [rootDir]`. rootDir (default: the repo root) is the directory that
// holds lib/site/ and content/work/; tests pass a fixture root from tests/fixtures/drafts/.
// Pure file reads; no network, no writes. Tested by tests/scripts/check-drafts.test.ts.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = "lib/site";
const DATA = `${SITE_DIR}/data.ts`;
const WORK = "content/work";
const PLACEHOLDER = /\[placeholder/i;

if (process.env.CONTEXT !== "production") {
  console.log(`check-drafts: skipped (CONTEXT=${process.env.CONTEXT ?? "unset"}; only production builds are gated).`);
  process.exit(0);
}

/** Every line of `text` matching `pattern`, as "file:line: text" findings. */
function linesWith(file, text, pattern) {
  return text.split("\n").flatMap((line, i) => (pattern.test(line) ? [`${file}:${i + 1}: ${line.trim()}`] : []));
}

const hits = [];

const data = readFileSync(path.join(root, DATA), "utf8");
data.split("\n").forEach((line, i) => {
  if (/^\s*draft:\s*true\b/.test(line)) hits.push(`${DATA}:${i + 1}: site.draft is true`);
});
const siteModules = readdirSync(path.join(root, SITE_DIR))
  .filter((name) => name.endsWith(".ts"))
  .sort();
for (const name of siteModules) {
  const file = `${SITE_DIR}/${name}`;
  hits.push(...linesWith(file, readFileSync(path.join(root, file), "utf8"), PLACEHOLDER));
}

const mdxFiles = readdirSync(path.join(root, WORK))
  .filter((name) => name.endsWith(".mdx"))
  .sort();
for (const name of mdxFiles) {
  const file = `${WORK}/${name}`;
  const text = readFileSync(path.join(root, file), "utf8");
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? "";
  front.split("\n").forEach((line, i) => {
    if (/^draft:\s*true\b/.test(line)) hits.push(`${file}:${i + 2}: frontmatter draft is true`);
  });
  hits.push(...linesWith(file, text, PLACEHOLDER));
}

if (hits.length === 0) {
  console.log("check-drafts: no draft copy found; production build may proceed.");
  process.exit(0);
}
console.error(`check-drafts: ${hits.length} draft or placeholder hit(s) block this production build:`);
for (const hit of hits) console.error(`  ${hit}`);
process.exit(1);
