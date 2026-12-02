import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

/** Unit tests: jsdom, `tests/**` only; Playwright specs (tests/e2e) and build-output tests (tests/seo, see vitest.build.config.ts) are excluded. */
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname) } },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: ["tests/e2e/**", "tests/seo/**", "node_modules/**"],
    setupFiles: ["tests/setup.ts"],
    passWithNoTests: true,
  },
});
