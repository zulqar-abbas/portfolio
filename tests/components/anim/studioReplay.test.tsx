import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { StudioReplay } from "@/components/work/anim/StudioReplay";
import { STUDIO_FINAL_MS, STUDIO_LOOP_MS, studioFrameAt } from "@/components/work/anim/studioTimeline";
import { studioReplay } from "@/lib/site/animations";
import { mockIntersection, mockReducedMotion } from "./helpers";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("StudioReplay", () => {
  // Catches: a blank or half-built stage for reduced-motion users and before hydration (initial state
  // still the draft page, or the timeline started despite prefers-reduced-motion).
  it("renders the published page and schedules nothing when reduced motion is on", () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    mockIntersection(true);
    render(<StudioReplay />);
    expect(screen.getByText(studioReplay.page.toast)).toBeInTheDocument();
    expect(screen.getByText(studioReplay.page.headline.after)).toBeInTheDocument();
    expect(screen.getByText(studioReplay.page.addedBenefit)).toBeInTheDocument();
    expect(screen.getByText(studioReplay.state.live)).toBeInTheDocument();
    expect(screen.queryByText(studioReplay.page.headline.before)).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  // Catches: the reduced-motion / server / no-JS frame dropping the proposal card, so it no longer matches
  // the approved prototype's end state (proposal, reply, "Publish it" and the confirm card all shown).
  it("shows the whole exchange in the final frame: proposal, reply, Publish it and the confirm card", () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    mockIntersection(true);
    render(<StudioReplay />);
    const bubble = (text: string) => screen.getByText(text).closest(".st-m");
    expect(bubble(studioReplay.chat.proposal.heading)).toHaveAttribute("data-on");
    expect(bubble(studioReplay.chat.done)).toHaveAttribute("data-on");
    expect(bubble(studioReplay.chat.publish)).toHaveAttribute("data-on");
    expect(bubble(studioReplay.chat.confirm.text)).toHaveAttribute("data-on");
    expect(bubble(studioReplay.chat.request)).not.toHaveAttribute("data-on");
  });

  // Catches: a run that starts on the finished page instead of the draft (the typed request would
  // never play), or that leaves a timer behind after the stage unmounts.
  it("starts from the draft page, types the request, and clears every timer on unmount", () => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    mockIntersection(true);
    const { unmount } = render(<StudioReplay />);
    expect(screen.getByText(studioReplay.page.headline.before)).toBeInTheDocument();
    expect(screen.queryByText(studioReplay.page.toast)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(300 + 26 * 10);
    });
    expect(screen.getByText(studioReplay.chat.request.slice(0, 11))).toBeInTheDocument();
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("studioFrameAt", () => {
  // Catches: the loop ending on the wrong frame (final frame not the published page) or a typed
  // request lingering in the input after its bubble has been sent.
  it("starts as a draft with an empty chat and ends published with the input cleared", () => {
    const first = studioFrameAt(0);
    expect(first).toMatchObject({ published: false, m1: false, added: false, headline: studioReplay.page.headline.before });
    const last = studioFrameAt(STUDIO_FINAL_MS);
    expect(last).toMatchObject({ published: true, m5: true, added: true, kept: true, typed: "", headline: studioReplay.page.headline.after });
    expect(STUDIO_FINAL_MS).toBeLessThan(STUDIO_LOOP_MS);
  });
});
