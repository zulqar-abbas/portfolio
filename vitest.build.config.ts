import { defineConfig } from "vitest/config";
import path from "node:path";

/**
 * Build-output tests (R24): node environment, `tests/seo/**` only. They read the exported `out/`, so run
 * them through `npm run test:build` (which builds first). Kept out of the default `npm test`.
 */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname) } },
  test: {
    environment: "node",
    include: ["tests/seo/**/*.test.ts"],
  },
});
