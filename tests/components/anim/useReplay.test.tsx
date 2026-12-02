import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { useReplay } from "@/components/work/anim/useReplay";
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
