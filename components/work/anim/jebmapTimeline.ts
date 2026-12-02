import { jebmapReplay as copy } from "@/lib/site/animations";

/** Loop length: a new run starts every 11 s (prototype `LOOP`). */
export const JEB_LOOP_MS = 11000;

/** Per statement file: appears, starts "Reading and checking", and is ticked (prototype `FILES`). */
const FILE_MS = [
  { show: 400, read: 900, done: 2000 },
  { show: 600, read: 1100, done: 2300 },
  { show: 800, read: 1300, done: 2500 },
] as const;
const PRESS_MS = { on: 200, off: 380 } as const;
const AI_MS = 2700;
const NAMED_MS = { start: 3000, step: 220 } as const;
const PLACED_MS = { start: 4400, step: 220 } as const;
/** The three AI phases start running at these times (phase 1 at `AI_MS`) and finish at the next one. */
const PHASE_RUN_MS = [AI_MS, 4200, 5700] as const;
const PHASE_DONE_MS = [4200, 5700, 6300] as const;
const RULED_MS = 5000;
const DASH_MS = 6700;
const READY_MS = 7600;
const FADE_MS = 10300;
/** Number of activity rows: taken from the copy, so adding or removing a row keeps the timeline in step. */
const ROW_COUNT = copy.activity.rows.length;
/** Final (reduced-motion / server) frame: the dashboard with the toast, before the fade. */
export const JEB_FINAL_MS = READY_MS;

/** Status of a statement file: not shown yet, uploading, being read, or checked. */
export type FileStatus = "hidden" | "uploading" | "reading" | "ok";
/** Status of an AI phase row. */
export type PhaseStatus = "idle" | "run" | "done";
/** Which nav item is highlighted. */
export type JebNav = "upload" | "activity" | "home";

/** Everything the JebMap scene needs to draw one moment of the timeline. */
export interface JebFrame {
  /** The "Choose PDFs" button is mid-press. */
  pressed: boolean;
  files: readonly FileStatus[];
  /** The AI phase list is visible. */
  ai: boolean;
  phases: readonly PhaseStatus[];
  nav: JebNav;
  /** Per row: raw text replaced by the clean name. */
  named: readonly boolean[];
  /** Per row: category chip shown. */
  placed: readonly boolean[];
  /** The "Rule applied" pill is shown. */
  ruled: boolean;
  /** The dashboard has replaced the activity list. */
  dash: boolean;
  /** The "Every rupee explained" toast is showing. */
  ready: boolean;
  fade: boolean;
}

/**
 * Pure: the scene at `t` ms into a run, matching what the prototype's timeline has done by then.
 * `jebFrameAt(JEB_FINAL_MS)` is the finished dashboard with the toast (the reduced-motion / no-JS
 * frame); `jebFrameAt(0)` is the empty first frame.
 */
export function jebFrameAt(t: number): JebFrame {
  const rows = Array.from({ length: ROW_COUNT }, (_, i) => i);
  return {
    pressed: t >= PRESS_MS.on && t < PRESS_MS.off,
    files: FILE_MS.map((f): FileStatus => (t >= f.done ? "ok" : t >= f.read ? "reading" : t >= f.show ? "uploading" : "hidden")),
    ai: t >= AI_MS,
    phases: PHASE_RUN_MS.map((run, i): PhaseStatus => (t >= PHASE_DONE_MS[i] ? "done" : t >= run ? "run" : "idle")),
    nav: t >= DASH_MS ? "home" : t >= AI_MS ? "activity" : "upload",
    named: rows.map((i) => t >= NAMED_MS.start + i * NAMED_MS.step),
    placed: rows.map((i) => t >= PLACED_MS.start + i * PLACED_MS.step),
    ruled: t >= RULED_MS,
    dash: t >= DASH_MS,
    ready: t >= READY_MS,
    fade: t >= FADE_MS,
  };
}

/** Every time (ms from run start, ascending, unique) at which `jebFrameAt` changes. */
export const JEB_CUES: readonly number[] = Array.from(
  new Set([
    PRESS_MS.on,
    PRESS_MS.off,
    ...FILE_MS.flatMap((f) => [f.show, f.read, f.done]),
    AI_MS,
    ...Array.from({ length: ROW_COUNT }, (_, i) => NAMED_MS.start + i * NAMED_MS.step),
    ...Array.from({ length: ROW_COUNT }, (_, i) => PLACED_MS.start + i * PLACED_MS.step),
    ...PHASE_RUN_MS,
    ...PHASE_DONE_MS,
    RULED_MS,
    DASH_MS,
    READY_MS,
    FADE_MS,
  ]),
).sort((a, b) => a - b);
