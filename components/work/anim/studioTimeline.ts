import { studioReplay as copy } from "@/lib/site/animations";

/** Loop length: a new run starts every 13 s (prototype `LOOP`). */
export const STUDIO_LOOP_MS = 13000;

const TYPE1 = { start: 300, step: 26 } as const;
const TYPE2_STEP_MS = 60;
/** Request 1 is fully typed at this time (the last character lands one step earlier). */
const T1 = TYPE1.start + copy.chat.request.length * TYPE1.step;
/** Gap between the end of the first exchange and the start of typing "Publish it". */
const TYPE2_START_MS = T1 + 5100;
/** "Publish it" is fully typed at this time. */
const T2 = TYPE2_START_MS + copy.chat.publish.length * TYPE2_STEP_MS;

/** Offsets (ms) from `T1` (first request sent) at which each step of the change happens (prototype `run`). */
const A = {
  sent: T1 + 250,
  typingOn: T1 + 550,
  proposal: T1 + 1500,
  check1: T1 + 1900,
  check2: T1 + 2200,
  busy: T1 + 2500,
  headlineOut: T1 + 3300,
  applied: T1 + 3500,
  kept: T1 + 3700,
  flashOff: T1 + 4300,
} as const;
const B = {
  sent: T2 + 250,
  confirm: T2 + 800,
  click: T2 + 1700,
  published: T2 + 1950,
} as const;
const FADE_MS = STUDIO_LOOP_MS - 700;
/** Time of the published moment, before the fade; `STUDIO_FINAL_FRAME` builds on the frame at this time. */
export const STUDIO_FINAL_MS = B.published;

/** Everything the Studio scene needs to draw one moment of the timeline. */
export interface StudioFrame {
  /** Text typed so far in the chat input (empty between requests). */
  typed: string;
  /** Current headline text on the live page. */
  headline: string;
  /** The headline is mid cross-fade (hidden for 200 ms while the text changes). */
  headlineHidden: boolean;
  /** The fourth benefit is added. */
  added: boolean;
  /** The "your edit, kept" pin on the host line is visible. */
  kept: boolean;
  /** The headline and benefits sections are highlighted as "being changed". */
  busy: boolean;
  /** The same sections flash green after the change lands. */
  flash: boolean;
  /** Chat bubbles visible: request 1, typing dots, proposal, done, request 2, publish confirmation. */
  m1: boolean;
  typing: boolean;
  m2: boolean;
  m3: boolean;
  m4: boolean;
  m5: boolean;
  /** Proposal check pills ticked. */
  c1: boolean;
  c2: boolean;
  /** The "Publish" button is mid-press. */
  clicked: boolean;
  /** The page is live: toast shown, state pill says LIVE. */
  published: boolean;
  fade: boolean;
}

function typedAt(text: string, start: number, step: number, t: number): string {
  if (t < start) return "";
  return text.slice(0, Math.min(text.length, Math.floor((t - start) / step) + 1));
}

/**
 * Pure: the scene at `t` ms into a run, matching what the prototype's timeline has done by then.
 * `studioFrameAt(STUDIO_FINAL_MS)` is the published page as a live run ends (the reduced-motion / no-JS
 * frame is `STUDIO_FINAL_FRAME`, which also keeps the proposal card);
 * `studioFrameAt(0)` is the draft page with an empty chat. Typed text exists only while a request is
 * being typed, then the input clears as the bubble appears.
 */
export function studioFrameAt(t: number): StudioFrame {
  const typing1 = t < A.sent;
  const typing2 = t >= TYPE2_START_MS && t < B.sent;
  const typed = typing1
    ? typedAt(copy.chat.request, TYPE1.start, TYPE1.step, t)
    : typing2
      ? typedAt(copy.chat.publish, TYPE2_START_MS, TYPE2_STEP_MS, t)
      : "";
  const applied = t >= A.applied;
  return {
    typed,
    headline: applied ? copy.page.headline.after : copy.page.headline.before,
    headlineHidden: t >= A.headlineOut && t < A.applied,
    added: applied,
    kept: t >= A.kept,
    busy: t >= A.busy && t < A.kept,
    flash: t >= A.kept && t < A.flashOff,
    m1: t >= A.sent && t < B.sent,
    typing: t >= A.typingOn && t < A.proposal,
    m2: t >= A.proposal && t < B.sent,
    m3: t >= A.flashOff,
    m4: t >= B.sent,
    m5: t >= B.confirm,
    c1: t >= A.check1,
    c2: t >= A.check2,
    clicked: t >= B.click && t < B.published,
    published: t >= B.published,
    fade: t >= FADE_MS,
  };
}

/**
 * The final frame (server render, no JS, reduced motion, and before a run starts): the published page with
 * the whole exchange in the chat, matching the approved prototype's `finalState()`: the proposal card
 * (checks ticked), the "done" reply, "Publish it" and the confirm card (m2 to m5); the first request (m1)
 * is not shown. It differs from the end of a live run, where the proposal leaves when "Publish it" is
 * sent; the prototype's reduced-motion state keeps it so the frame tells the whole story.
 */
export const STUDIO_FINAL_FRAME: StudioFrame = { ...studioFrameAt(STUDIO_FINAL_MS), m1: false, m2: true };

/**
 * Every time (ms from run start, ascending, unique) at which `studioFrameAt` changes: each typed
 * character of both requests, plus every step above.
 */
export const STUDIO_CUES: readonly number[] = Array.from(
  new Set([
    ...Array.from({ length: copy.chat.request.length }, (_, i) => TYPE1.start + i * TYPE1.step),
    ...Array.from({ length: copy.chat.publish.length }, (_, i) => TYPE2_START_MS + i * TYPE2_STEP_MS),
    ...Object.values(A),
    ...Object.values(B),
    FADE_MS,
  ]),
).sort((a, b) => a - b);
