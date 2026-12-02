import type { EngineCopy } from "@/lib/site/animations";

/** Key of a status line in `engineReplay.steps`. */
export type EngineStep = keyof EngineCopy["steps"];

/** A group of page pieces revealed together when a status line finishes. */
export type EnginePiece = "nav" | "badge" | "hl" | "ben" | "spk" | "form" | "rem";

/** State of one status line. */
export type StepState = "idle" | "run" | "done";

/**
 * One status line's timing (ms from the start of a run), copied from the prototype's `STATUS` table.
 * `piece` is the page group it reveals when done; `wideOnly` lines are hidden in the stacked layout.
 */
export interface StepTiming {
  key: EngineStep;
  start: number;
  done: number;
  piece: EnginePiece | null;
  wideOnly: boolean;
}

/** Status lines in display order with the prototype's timings (engine-v3.html `STATUS`). */
export const ENGINE_STEPS: readonly StepTiming[] = [
  { key: "read", start: 1600, done: 2300, piece: "nav", wideOnly: false },
  { key: "brand", start: 2300, done: 3000, piece: "badge", wideOnly: false },
  { key: "audience", start: 2300, done: 3300, piece: null, wideOnly: false },
  { key: "headline", start: 3300, done: 4000, piece: "hl", wideOnly: false },
  { key: "learn", start: 3300, done: 4300, piece: "ben", wideOnly: true },
  { key: "form", start: 3500, done: 4500, piece: "form", wideOnly: true },
  { key: "proof", start: 4000, done: 4900, piece: "spk", wideOnly: true },
  { key: "reminders", start: 4500, done: 5400, piece: "rem", wideOnly: false },
];

/** Loop length: a new run starts every 9 s. */
export const ENGINE_LOOP_MS = 9000;
/** First typed character, and the gap between characters. */
const TYPE_START_MS = 300;
const TYPE_STEP_MS = 55;
/** The "Build my webinar" button is pressed between these times. */
const PRESS_MS = 1250;
const RELEASE_MS = 1450;
/** "all done" and the ready toast. This is also the final (reduced-motion / server) frame. */
export const ENGINE_READY_MS = 5700;
/** The window fades out before the loop restarts. */
const FADE_MS = 8400;

/** Everything the engine scene needs to draw one moment of the timeline. */
export interface EngineFrame {
  /** Number of characters of the URL typed so far. */
  typed: number;
  pressed: boolean;
  /** Brand colours applied (logo, Register button, swatches). */
  brand: boolean;
  steps: Readonly<Record<EngineStep, StepState>>;
  pieces: ReadonlySet<EnginePiece>;
  running: number;
  ready: boolean;
  fade: boolean;
}

const brandDoneMs = ENGINE_STEPS.find((s) => s.key === "brand")?.done ?? 0;

/**
 * Pure: the scene at `t` ms into a run, matching what the prototype's timeline has done by then.
 * `engineFrameAt(ENGINE_READY_MS)` is the finished page (no fade). Used by `EngineReplay` for both the
 * initial/final render and every cue during playback.
 */
export function engineFrameAt(t: number, urlLength: number): EngineFrame {
  const typed = t < TYPE_START_MS ? 0 : Math.min(urlLength, Math.floor((t - TYPE_START_MS) / TYPE_STEP_MS) + 1);
  const entries = ENGINE_STEPS.map((s): [EngineStep, StepState] => [s.key, t >= s.done ? "done" : t >= s.start ? "run" : "idle"]);
  const steps = Object.fromEntries(entries) as Record<EngineStep, StepState>; // keys come from ENGINE_STEPS, which covers every step
  const pieces = new Set(ENGINE_STEPS.flatMap((s) => (s.piece !== null && t >= s.done ? [s.piece] : [])));
  return {
    typed,
    pressed: t >= PRESS_MS && t < RELEASE_MS,
    brand: t >= brandDoneMs,
    steps,
    pieces,
    running: entries.filter(([, state]) => state === "run").length,
    ready: t >= ENGINE_READY_MS,
    fade: t >= FADE_MS,
  };
}

/**
 * Pure: every time (ms) at which the frame changes during one run, ascending and de-duplicated, ending
 * with the fade. `EngineReplay` schedules one `at(cue)` per entry; the loop restart is the hook's job.
 */
export function engineCues(urlLength: number): number[] {
  const typing = Array.from({ length: urlLength }, (_, i) => TYPE_START_MS + i * TYPE_STEP_MS);
  const steps = ENGINE_STEPS.flatMap((s) => [s.start, s.done]);
  return [...new Set([...typing, PRESS_MS, RELEASE_MS, ...steps, ENGINE_READY_MS, FADE_MS])].sort((a, b) => a - b);
}
