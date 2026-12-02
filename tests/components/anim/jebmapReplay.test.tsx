import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { JebmapReplay } from "@/components/work/anim/JebmapReplay";
import { jebmapReplay } from "@/lib/site/animations";
import { mockIntersection, mockReducedMotion } from "./helpers";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("JebmapReplay", () => {
  // Catches: a blank or half-built stage for reduced-motion users and before hydration (initial state
  // still the empty first frame, or the timeline started despite prefers-reduced-motion).
  it("renders the finished dashboard and schedules nothing when reduced motion is on", () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    mockIntersection(true);
    render(<JebmapReplay />);
    // The toast text is always in the DOM (it fades in), so assert the scene's ready state instead.
    const scene = screen.getByRole("img").querySelector(".jm-sc");
    expect(scene).toHaveAttribute("data-ready");
    expect(scene).toHaveAttribute("data-dash");
    expect(screen.getByText(jebmapReplay.ready)).toBeInTheDocument();
    expect(screen.getByText(jebmapReplay.files[0].ok)).toBeInTheDocument();
    expect(screen.queryByText(jebmapReplay.fileStatus.uploading)).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});
