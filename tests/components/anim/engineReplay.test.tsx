import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { EngineReplay } from "@/components/work/anim/EngineReplay";
import { engineReplay } from "@/lib/site/animations";
import { mockIntersection, mockReducedMotion } from "./helpers";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("EngineReplay", () => {
  // Catches: a blank or half-built stage for reduced-motion users and before hydration (initial state
  // not the final frame, or the timeline started despite prefers-reduced-motion).
  it("renders the finished page and schedules nothing when reduced motion is on", () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    mockIntersection(true);
    render(<EngineReplay />);
    expect(screen.getByText(engineReplay.ready)).toBeInTheDocument();
    expect(screen.getByText(engineReplay.url)).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  // Catches: timers firing on an unmounted component (memory leak, setState on an unmounted tree).
  // Fake timers also fake requestAnimationFrame, so the count covers pending frames too.
  it("clears every timer and frame on unmount", () => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    mockIntersection(true);
    const { unmount } = render(<EngineReplay />);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
