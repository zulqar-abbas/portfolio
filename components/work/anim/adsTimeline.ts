import { adsReplay, type AdsCopy } from "@/lib/site/animations";

/** Key of a check row in `adsReplay.checks`. */
export type AdsCheck = keyof AdsCopy["checks"];

/** Loop length: a new run starts every 9 s (prototype `LOOP`). */
export const ADS_LOOP_MS = 9000;
/** The scan line sweeps the ad between these times; it is the cue that "WOW is checking". */
const SCAN_START_MS = 900;
const SCAN_END_MS = 1800;
/** The three fixes: colours, then logo, then words (the prototype's `c-on`, `l-on`, `w-on`). */
const COLOURS_MS = 1800;
const LOGO_MS = 2900;
export const ADS_WORDS_START_MS = 3900;
/** Letters settle from the wrong text to the right text over these durations from `ADS_WORDS_START_MS`. */
const WORDS_DURATION_MS = { headline: 700, date: 600, button: 500 } as const;
/** End of the longest settle; the frame loop stops here. */
export const ADS_WORDS_END_MS = ADS_WORDS_START_MS + WORDS_DURATION_MS.headline;
/** The tag flips to "On-brand" and the ad lifts 4px. */
const OK_MS = 4900;
/** The four placement sizes appear one after another. */
const SIZES_START_MS = 5500;
const SIZES_STEP_MS = 160;
/** The stage fades out before the loop restarts. */
const FADE_MS = 8400;
/** Final (reduced-motion / server) frame: everything on, after the last size, before the fade. */
export const ADS_FINAL_MS = SIZES_START_MS + (adsReplay.sizes.length - 1) * SIZES_STEP_MS + SIZES_STEP_MS;

/** The ad's three texts at one moment. */
export interface AdsText {
  headline: string;
  date: string;
  button: string;
}

/** Everything the ads scene needs to draw one moment of the timeline. */
export interface AdsFrame {
  /** Brand colours applied (prototype `c-on`). */
  colours: boolean;
  /** Real logo shown instead of the fake one (`l-on`). */
  logo: boolean;
  /** Words fixed or being fixed (`w-on`: the headline blur clears). */
  words: boolean;
  /** The scan line is sweeping. */
  scanning: boolean;
  /** Tag reads "On-brand" and the ad is lifted. */
  ok: boolean;
  /** Which check rows are ticked. */
  checks: Readonly<Record<AdsCheck, boolean>>;
  /** How many of the four placement sizes are showing. */
  sizes: number;
  fade: boolean;
  text: AdsText;
}

/**
 * Pure: the letters of `from` settling into `to` as progress `u` goes 0 to 1 (prototype `unscramble`).
 * `u >= 1` is exactly `to`. At 0 it is `from` cut to the length of `to`, as in the prototype.
 */
export function settleText(from: string, to: string, u: number): string {
  if (u >= 1) return to;
  const n = Math.max(from.length, to.length);
  const k = Math.floor(Math.max(0, u) * n);
  return to.slice(0, k) + from.slice(k, Math.max(k, from.length)).slice(0, Math.max(0, to.length - k));
}

const { wrong, right } = adsReplay.ad;

/**
 * Pure: the scene at `t` ms into a run, matching what the prototype's timeline has done by then.
 * `adsFrameAt(ADS_FINAL_MS)` is the finished ad (no fade); `adsFrameAt(0)` is the typical AI ad. The
 * text settles continuously between `ADS_WORDS_START_MS` and `ADS_WORDS_END_MS`, so `AdsReplay` feeds
 * `t` from the replay's animation-frame loop in that window and from the cues everywhere else.
 */
export function adsFrameAt(t: number): AdsFrame {
  const into = t - ADS_WORDS_START_MS;
  const progress = (ms: number) => (into <= 0 ? 0 : into / ms);
  return {
    colours: t >= COLOURS_MS,
    logo: t >= LOGO_MS,
    words: t >= ADS_WORDS_START_MS,
    scanning: t >= SCAN_START_MS && t < SCAN_END_MS,
    ok: t >= OK_MS,
    checks: { colours: t >= COLOURS_MS, logo: t >= LOGO_MS, words: t >= ADS_WORDS_START_MS },
    sizes: t < SIZES_START_MS ? 0 : Math.min(adsReplay.sizes.length, Math.floor((t - SIZES_START_MS) / SIZES_STEP_MS) + 1),
    fade: t >= FADE_MS,
    text: {
      headline: settleText(wrong.headline, right.headline, progress(WORDS_DURATION_MS.headline)),
      date: settleText(wrong.date, right.date, progress(WORDS_DURATION_MS.date)),
      button: settleText(wrong.button, right.button, progress(WORDS_DURATION_MS.button)),
    },
  };
}

/**
 * Cues (ms from run start, ascending) at which the frame changes other than the word settle, which
 * is driven by animation frames from `ADS_WORDS_START_MS`. `AdsReplay` schedules one `at(cue)` each.
 * `ADS_WORDS_START_MS` is deliberately a cue as well as the start of that frame loop: the cue sets `t`,
 * then `AdsReplay`'s own `at` at the same time starts the loop (it is scheduled after the cues).
 */
export const ADS_CUES: readonly number[] = [
  SCAN_START_MS,
  SCAN_END_MS,
  LOGO_MS,
  ADS_WORDS_START_MS,
  OK_MS,
  ...adsReplay.sizes.map((_, i) => SIZES_START_MS + i * SIZES_STEP_MS),
  FADE_MS,
];
