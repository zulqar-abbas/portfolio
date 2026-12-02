import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import path from "node:path";

/**
 * Static-export config. Output goes to `out/` (published by netlify.toml).
 * `turbopack.root` and `outputFileTracingRoot` pin the project root because this
 * worktree sits inside a folder that has its own package-lock.json.
 * MDX (R3): case study bodies in `content/work/*.mdx` compile through @next/mdx. Plugins are passed by
 * package name (strings) because Turbopack needs serialisable options; `remark-frontmatter` stops the
 * YAML block rendering as text (gray-matter reads it in `lib/content/caseStudies.ts`).
 */
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: path.resolve(__dirname) },
  outputFileTracingRoot: path.resolve(__dirname),
};

const withMDX = createMDX({ options: { remarkPlugins: ["remark-frontmatter"] } });

export default withMDX(config);
