import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * E2E config. Specs live in tests/e2e. The webServer serves the exported `out/`
 * (run `npm run build` first) via scripts/serve-out.mjs, which returns out/404.html
 * with HTTP 404 for unknown paths and serves trailing-slash routes from index.html.
 */
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "node scripts/serve-out.mjs",
    url: `http://localhost:${PORT}/`,
    env: { PORT: String(PORT) },
    reuseExistingServer: false,
  },
});
