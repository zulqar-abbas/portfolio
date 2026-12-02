import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Vitest runs without `globals`, so Testing Library cannot register its own auto-cleanup.
// Unmount after each test so one test's rendered tree never leaks into the next.
afterEach(() => {
  cleanup();
});

// `next/font/google` loaders only work inside the Next compiler; under Vitest every loader is a stub
// that returns empty class names, so components that declare fonts at module scope can be imported.
vi.mock("next/font/google", () => ({
  default: {},
  ...Object.fromEntries(
    ["Fraunces", "Outfit"].map((name) => [name, () => ({ className: "", variable: "", style: { fontFamily: name } })]),
  ),
}));
