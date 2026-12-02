import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { useReplay, type ReplayControls } from "@/components/work/anim/useReplay";
import { mockIntersection, mockReducedMotion } from "./helpers";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Minimal consumer: one timeout and one animation frame per run, and the run id on screen. */
function Probe() {
  const { ref, runId } = useReplay<HTMLDivElement>({
    timeline: ({ at, frame }) => {
      at(5000, () => undefined);
      frame(() => undefined);
    },
  });
  return <div ref={ref}>{`run ${runId}`}</div>;
}

describe("useReplay", () => {
  // Catches: a replay that keeps its timers and frames running after it scrolls out of view (wasted
  // CPU and battery), or that resumes mid-way instead of restarting from the beginning on re-entry.
  it("stops everything when the stage leaves the viewport and restarts with a new run on re-entry", () => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    const io = mockIntersection(false);
    render(<Probe />);
    expect(screen.getByText("run 0")).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);

    act(() => io.report(true));
    expect(screen.getByText("run 1")).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(2);

    act(() => io.report(false));
    expect(vi.getTimerCount()).toBe(0);

    act(() => io.report(true));
    expect(screen.getByText("run 2")).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(2);
  });
});

describe("useReplay controls", () => {
  // Catches: a count-up driven by `frame` reading time since page load instead of since the run
  // started, so on a late scroll-in (or a re-entry) it jumps straight to the end.
  it("passes frame callbacks the ms elapsed since the run started", () => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    const io = mockIntersection(false);
    const seen: number[] = [];
    function Counter() {
      const { ref } = useReplay<HTMLDivElement>({ timeline: ({ frame }) => frame((elapsed) => seen.push(elapsed)) });
      return <div ref={ref} />;
    }
    render(<Counter />);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    act(() => io.report(true));
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBeGreaterThanOrEqual(0);
    expect(seen[0]).toBeLessThan(50);
  });

  // Catches: a stale callback from a stopped run (e.g. a count-up step) rescheduling timers after the
  // stage left view, which would keep the replay running off screen.
  it("makes a stopped run's at and frame no-ops", () => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    const io = mockIntersection(false);
    const box: { controls?: ReplayControls } = {};
    function Capture() {
      const { ref } = useReplay<HTMLDivElement>({
        timeline: (controls) => {
          box.controls = controls;
        },
      });
      return <div ref={ref} />;
    }
    render(<Capture />);
    act(() => io.report(true));
    act(() => io.report(false));
    const stale = box.controls;
    if (stale === undefined) throw new Error("timeline never ran");
    stale.at(100, () => undefined);
    stale.frame(() => undefined);
    expect(vi.getTimerCount()).toBe(0);
  });
});
