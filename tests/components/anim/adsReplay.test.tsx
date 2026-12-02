import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { AdsReplay } from "@/components/work/anim/AdsReplay";
import { ADS_WORDS_END_MS, adsFrameAt } from "@/components/work/anim/adsTimeline";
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

describe("AdsReplay time", () => {
  // Catches: a late animation frame rewinding the ad to an earlier state (back to "Typical AI ad").
  it("keeps the later state when a late frame from the word settle fires after later cues", () => {
    // Fake timers except requestAnimationFrame, which is queued by hand so one frame can fire late.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date", "performance"] });
    const frames = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frames.set(nextId, cb);
      return nextId++;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
    mockReducedMotion(false);
    mockIntersection(true);
    render(<AdsReplay />);
    act(() => {
      vi.advanceTimersByTime(6000); // past the tag (4.9 s) and all four sizes (5.98 s)
    });
    expect(screen.getByText(adsReplay.tag.ok)).toBeInTheDocument();
    const late = [...frames.values()];
    expect(late.length).toBeGreaterThan(0);
    act(() => late.forEach((cb) => cb(4000))); // a frame stamped 4.0 s arrives at 6.0 s
    expect(screen.getByText(adsReplay.tag.ok)).toBeInTheDocument();
    expect(screen.queryByText(adsReplay.tag.generic)).toBeNull();
  });
});

describe("adsFrameAt", () => {
  // Catches: the unscramble ending on a half-fixed word (or the start not showing the typical AI ad).
  it("shows the misspelled texts at the start and exactly the right ones when the settle ends", () => {
    expect(adsFrameAt(0).text).toEqual({
      headline: adsReplay.ad.wrong.headline,
      date: adsReplay.ad.wrong.date,
      button: adsReplay.ad.wrong.button,
    });
    expect(adsFrameAt(ADS_WORDS_END_MS).text).toEqual({
      headline: adsReplay.ad.right.headline,
      date: adsReplay.ad.right.date,
      button: adsReplay.ad.right.button,
    });
  });
});
