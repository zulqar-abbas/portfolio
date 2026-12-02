// Broken-link check for the exported site. Usage: node scripts/check-links.mjs [dir]  (default: out)
// Scans every *.html under dir, collects internal href/src values, and verifies each resolves to a
// file using trailingSlash semantics ("/work/engine/" -> work/engine/index.html). Query strings are
// ignored for file lookup. "/path/#slug" and "#slug" targets must have a matching id in the target
// HTML. Skips mailto:, tel:, http(s):// and protocol-relative URLs. Exit 1 lists every broken link.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
}

const isFile = (p) => {
  try { return statSync(p).isFile(); } catch { return false; }
};

/** Maps a site path (no query/hash) to the file that serves it, or null. */
function resolveFile(sitePath) {
  const target = path.join(root, sitePath);
  if (sitePath.endsWith("/")) return isFile(path.join(target, "index.html")) ? path.join(target, "index.html") : null;
  for (const c of [target, `${target}.html`, path.join(target, "index.html")]) if (isFile(c)) return c;
  return null;
}

const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const html = readFileSync(file, "utf8");
    idCache.set(file, new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1])));
  }
  return idCache.get(file);
}

const htmlFiles = walk(root).filter((f) => f.endsWith(".html"));
const broken = [];
let checked = 0;

for (const file of htmlFiles) {
  const rel = "/" + path.relative(root, file).split(path.sep).join("/");
  const pagePath = rel.endsWith("/index.html") ? rel.slice(0, -"index.html".length) : rel;
  const html = readFileSync(file, "utf8");
  const refs = [...html.matchAll(/\s(?:href|src)=["']([^"']*)["']/g)].map((m) => m[1].replaceAll("&amp;", "&"));
  for (const ref of refs) {
    if (!ref || /^(mailto:|tel:|data:|javascript:|https?:|\/\/)/i.test(ref)) continue;
    if (ref.startsWith("#") && ref.length === 1) continue;
    checked++;
    const resolved = new URL(ref, `http://x${pagePath}`);
    const target = decodeURIComponent(resolved.pathname);
    const targetFile = resolveFile(target);
    if (!targetFile) { broken.push(`${rel}: ${ref} -> missing ${target}`); continue; }
    const hash = decodeURIComponent(resolved.hash.slice(1));
    if (hash && targetFile.endsWith(".html") && !idsOf(targetFile).has(hash)) {
      broken.push(`${rel}: ${ref} -> no id "${hash}" in ${target}`);
    }
  }
}

if (broken.length) {
  console.error(`${broken.length} broken link(s) in ${htmlFiles.length} page(s):`);
  for (const b of broken) console.error(`  ${b}`);
  process.exit(1);
}
console.log(`OK: ${checked} internal links checked across ${htmlFiles.length} pages, none broken.`);
