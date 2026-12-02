"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/** Scheduling functions handed to a replay timeline. Everything scheduled through them is tracked. */
export interface ReplayControls {
  /** Runs `fn` `ms` milliseconds from now (a tracked `setTimeout`); called from `timeline`, that is ms from the run start. */
  at: (ms: number, fn: () => void) => void;
  /**
   * Runs `fn` on the next animation frame (a tracked `requestAnimationFrame`) with `elapsed`, the ms
   * since the current run started (use it for progress, e.g. a count-up). Call again from `fn` to keep going.
   */
  frame: (fn: (elapsed: number) => void) => void;
}

/** Options for `useReplay`. */
export interface ReplayOptions {
  /**
   * Called once at the start of every run (first entry into view, every re-entry, every loop). Reset
   * the component to its first frame here, then schedule the rest with `at` / `frame`. The latest
   * function is always used, so an inline arrow is fine.
   */
  timeline: (controls: ReplayControls) => void;
  /** If set, a new run starts every `loopMs` (the prototype's loop length). Omit to play once per entry. */
  loopMs?: number;
  /** Visible fraction of the stage needed to start (default 0.35). Below it the run stops. */
  threshold?: number;
}

/** What `useReplay` returns. */
export interface ReplayState<T extends Element> {
  /** Attach to the stage root (the element whose visibility gates the replay). */
  ref: RefObject<T | null>;
  /**
   * 0 means "show the final state": server render, no JS yet, reduced motion, no IntersectionObserver,
   * or not yet scrolled into view. Each new run increments it (1, 2, ...). When the stage leaves the
   * viewport the run stops and `runId` keeps its value, so the last frame stays on screen.
   */
  runId: number;
  /** `runId === 0`: render the finished (final) frame. Use this rather than re-deriving it. */
  isFinal: boolean;
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Drives a case-study replay: plays the timeline only while the stage is at least `threshold` visible,
 * restarts it from the beginning on re-entry (and every `loopMs`), and never plays under
 * `prefers-reduced-motion: reduce` (switching it on mid-run stops the run and returns `runId` to 0).
 *
 * Guarantees: every timeout and animation frame scheduled through `at` / `frame` is cancelled when the
 * stage leaves view, when reduced motion turns on, and on unmount, so no callback ever runs on an
 * unmounted component. Each run gets its own `controls`; once that run is stopped or replaced, its
 * `at` / `frame` are no-ops, so a stale callback cannot schedule into a later run. No clock reads or randomness happen during render (all scheduling happens in
 * effects and observer callbacks). Without `IntersectionObserver` the replay never starts.
 *
 * Client only. Consumers: `EngineReplay` (A1), and `AdsReplay`, `JebmapReplay`, `StudioReplay` (A2 to A4).
 * Tests: `tests/components/anim/useReplay.test.tsx`, `engineReplay.test.tsx`.
 */
export function useReplay<T extends Element>({ timeline, loopMs, threshold = 0.35 }: ReplayOptions): ReplayState<T> {
  const ref = useRef<T | null>(null);
  const [runId, setRunId] = useState(0);
  const timelineRef = useRef(timeline);

  useEffect(() => {
    timelineRef.current = timeline;
  });

  useEffect(() => {
    const el = ref.current;
    if (el === null || typeof IntersectionObserver === "undefined") return;
    const motion = typeof window.matchMedia === "function" ? window.matchMedia(REDUCE_QUERY) : null;
    const timeouts = new Set<ReturnType<typeof setTimeout>>();
    const frames = new Set<number>();
    let run = 0; // id of the live run; 0 when stopped
    let runs = 0;
    let visible = false;

    const stop = () => {
      timeouts.forEach(clearTimeout);
      timeouts.clear();
      frames.forEach(cancelAnimationFrame);
      frames.clear();
      run = 0;
    };
    const controlsFor = (id: number, startedAt: number): ReplayControls => ({
      at: (ms, fn) => {
        if (run !== id) return;
        const handle = setTimeout(() => {
          timeouts.delete(handle);
          fn();
        }, ms);
        timeouts.add(handle);
      },
      frame: (fn) => {
        if (run !== id) return;
        const handle = requestAnimationFrame((time) => {
          frames.delete(handle);
          fn(Math.max(0, time - startedAt));
        });
        frames.add(handle);
      },
    });
    const start = () => {
      stop();
      runs += 1;
      run = runs;
      const controls = controlsFor(run, performance.now());
      setRunId((n) => n + 1);
      timelineRef.current(controls);
      if (loopMs !== undefined) controls.at(loopMs, start);
    };
    const sync = () => {
      const reduce = motion?.matches ?? false;
      if (visible && !reduce) {
        if (run === 0) start();
        return;
      }
      stop();
      if (reduce) setRunId(0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry === undefined) return;
        // A crossing exactly at the threshold can report a ratio a hair below it; allow for rounding.
        visible = entry.isIntersecting && entry.intersectionRatio >= threshold - 0.01;
        sync();
      },
      { threshold: [0, threshold] },
    );
    observer.observe(el);
    motion?.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      motion?.removeEventListener("change", sync);
      stop();
    };
  }, [loopMs, threshold]);

  return { ref, runId, isFinal: runId === 0 };
}
