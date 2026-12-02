import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdsReplay } from "@/components/work/anim/AdsReplay";
import { adsReplay } from "@/lib/site/animations";
import { mockIntersection, mockReducedMotion } from "./helpers";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("AdsReplay", () => {
  // Catches: a blank or half-built stage for reduced-motion users and before hydration (initial state
  // still the "typical AI ad" frame, or the timeline or a count-up started despite prefers-reduced-motion).
  it("renders the finished on-brand ad and schedules nothing when reduced motion is on", () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    mockIntersection(true);
    render(<AdsReplay />);
    expect(screen.getByText(adsReplay.tag.ok)).toBeInTheDocument();
    expect(screen.getByText(adsReplay.ad.right.headline)).toBeInTheDocument();
    expect(screen.queryByText(adsReplay.ad.wrong.headline)).toBeNull();
    // Fake timers also fake requestAnimationFrame, so this covers a pending frame too.
    expect(vi.getTimerCount()).toBe(0);
  });
});
