import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest runs without `globals`, so Testing Library cannot register its own auto-cleanup.
// Unmount after each test so one test's rendered tree never leaks into the next.
afterEach(() => {
  cleanup();
});
