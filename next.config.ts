import type { NextConfig } from "next";
import path from "node:path";

/**
 * Static-export config. Output goes to `out/` (published by netlify.toml).
 * `turbopack.root` and `outputFileTracingRoot` pin the project root because this
 * worktree sits inside a folder that has its own package-lock.json.
 */
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: path.resolve(__dirname) },
  outputFileTracingRoot: path.resolve(__dirname),
};

export default config;
