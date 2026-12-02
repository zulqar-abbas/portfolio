import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { caseStudyMetaSchema, type CaseStudyMeta } from "./schema";

/** A validated case study: frontmatter plus its source filename. The MDX body is not loaded here. */
export type CaseStudy = CaseStudyMeta & { file: string };

const DEFAULT_DIR = path.join(process.cwd(), "content", "work");

/** Parses and validates one file; throws with the filename and every failing field path. */
function readOne(dir: string, file: string): CaseStudy {
  const source = fs.readFileSync(path.join(dir, file), "utf8");
  let data: unknown;
  try {
    data = matter(source).data;
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    throw new Error(`${file}: frontmatter YAML could not be parsed: ${reason}`);
  }
  const parsed = caseStudyMetaSchema.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${file}: ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid case study frontmatter:\n${issues}`);
  }
  const expected = file.replace(/\.mdx$/, "");
  if (parsed.data.slug !== expected) {
    throw new Error(`${file}: slug: "${parsed.data.slug}" must equal the filename without .mdx ("${expected}")`);
  }
  return { ...parsed.data, file };
}

/**
 * Loads every `*.mdx` in `dir`, validates frontmatter, and returns published studies sorted by `order`.
 * Throws (failing the build) on invalid frontmatter, slug/filename mismatch, or duplicate `order`
 * (error names both files). Runs in Node only (build-time server components, tests).
 * Consumers: `app/page.tsx` (home cards), `app/work/[slug]/page.tsx` (page and next-link logic), the case
 * OG image route, `pageSlugs`, tests.
 */
export function loadCaseStudies(dir: string = DEFAULT_DIR): CaseStudy[] {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort();
  const all = files.map((f) => readOne(dir, f));
  const byOrder = new Map<number, string>();
  for (const s of all) {
    const prior = byOrder.get(s.order);
    if (prior) throw new Error(`Duplicate order ${s.order} in ${prior} and ${s.file}`);
    byOrder.set(s.order, s.file);
  }
  return all.filter((s) => s.published).sort((a, b) => a.order - b.order);
}

/**
 * Slugs of published studies that have their own page (`hasPage`), in `order`.
 * Consumers: `generateStaticParams` in `app/work/[slug]/page.tsx` and its OG image route, `app/sitemap.ts`.
 */
export function pageSlugs(dir: string = DEFAULT_DIR): string[] {
  return loadCaseStudies(dir).filter((s) => s.hasPage).map((s) => s.slug);
}
