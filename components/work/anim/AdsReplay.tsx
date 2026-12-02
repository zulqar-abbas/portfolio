"use client";

import { useState } from "react";
import { adsReplay as copy } from "@/lib/site/animations";
import { ReplayStage } from "./ReplayStage";
import {
  ADS_CUES,
  ADS_FINAL_MS,
  ADS_LOOP_MS,
  ADS_WORDS_END_MS,
  ADS_WORDS_START_MS,
  adsFrameAt,
  type AdsCheck,
} from "./adsTimeline";
import { useReplay } from "./useReplay";
import "./ads.css";

/** Order of the check rows (matches `copy.checks`). */
const CHECKS: readonly AdsCheck[] = ["colours", "logo", "words"];
/**
 * Placement thumbnails: design size in px and layout variant. Order matches `copy.sizes`, which holds
 * the labels (4:5, 9:16, 1:1, 1.91:1).
 */
const SIZES = [
  { width: 52, height: 65, variant: "" },
  { width: 40, height: 71, variant: "ad-tall" },
  { width: 56, height: 56, variant: "" },
  { width: 96, height: 50, variant: "ad-wide" },
] as const;

/**
 * Ads case-study replay (approved prototype `ads-v3.html`): a typical AI ad (purple gradient, fake
 * logo, misspelled words) is fixed in three beats (colours, logo, words) while three check rows tick,
 * then the on-brand ad spreads into four placement sizes, on a 9 s loop. Scene authored at 720x430,
 * stacked 380x700 below a 420px stage (`ReplayStage`).
 *
 * The first render (server, no JS, reduced motion) is the finished ad ("On-brand · made with WOW");
 * the timeline resets to the first frame only when `useReplay` starts a run (stage at least 35%
 * visible). Each frame is the pure `adsFrameAt(t)`: the cues set `t` at each beat, and from the words
 * beat a `frame()` loop feeds `t` the elapsed run time until the letters have settled (the prototype's
 * rAF unscramble). Words come from `adsReplay` in `lib/site/animations.ts`. Client component.
 * Consumer: `CaseVisual` (slot `ads-anim`), on the home card and the ads case study page.
 */
export function AdsReplay() {
  const [t, setT] = useState(ADS_FINAL_MS);
  const { ref, isFinal } = useReplay<HTMLDivElement>({
    loopMs: ADS_LOOP_MS,
    timeline: ({ at, frame }) => {
      setT(0);
      ADS_CUES.forEach((cue) => at(cue, () => setT(cue)));
      // ADS_WORDS_START_MS is also in ADS_CUES (that cue sets t to the start of the settle); this second
      // `at` is scheduled after it, so for the same time it runs after the cue and starts the frame loop.
      at(ADS_WORDS_START_MS, () => {
        const settle = (elapsed: number) => {
          const clamped = Math.min(ADS_WORDS_END_MS, Math.max(ADS_WORDS_START_MS, elapsed));
          // Time never goes backwards within a run: a late frame (janky frame, or a background tab where
          // rAF paused while timers ran) must not overwrite what a later cue (tag, sizes, fade) has set.
          setT((prev) => Math.max(prev, clamped));
          if (elapsed < ADS_WORDS_END_MS) frame(settle);
        };
        frame(settle);
      });
    },
  });
  const f = adsFrameAt(isFinal ? ADS_FINAL_MS : t);
  const adClass = ["ad-ad", f.colours && "ad-c", f.logo && "ad-l", f.words && "ad-w"].filter(Boolean).join(" ");

  return (
    <ReplayStage ref={ref} label={copy.ariaLabel} size={{ width: 720, height: 430 }} stacked={{ width: 380, height: 700 }} className="ad-stage">
      <div className="ad-sc" data-fade={f.fade || undefined}>
        <div className="ad-topbar">
          <span className="ad-wowmark">
            <b>{copy.brand.mark}</b>
            <span>{copy.brand.name}</span>
          </span>
          <span className="ad-tag" data-ok={f.ok || undefined}>
            {f.ok ? copy.tag.ok : copy.tag.generic}
          </span>
        </div>
        <div className="ad-adwrap">
          <div className={adClass} data-lift={f.ok || undefined}>
            <i className="ad-bg" />
            <i className="ad-bg2" />
            <span className="ad-logo-fake">{copy.ad.fakeLogo}</span>
            <span className="ad-logo-real">{copy.ad.logo}</span>
            <span className="ad-badge">{copy.ad.badge}</span>
            <p className="ad-hl">{f.text.headline}</p>
            <span className="ad-dt">{f.text.date}</span>
            <i className="ad-blob" />
            <i className="ad-photo" />
            <span className="ad-btn">{f.text.button}</span>
            <i className="ad-scan" data-on={f.scanning || undefined} />
          </div>
        </div>
        <div className="ad-side">
          <span className="ad-lede">{copy.lede}</span>
          {CHECKS.map((key) => (
            <div key={key} className={f.checks[key] ? "ad-check ad-on" : "ad-check"}>
              <i />
              <span>
                <b>{copy.checks[key].title}</b>
                <small>{copy.checks[key].detail}</small>
              </span>
            </div>
          ))}
          <div className="ad-sizes">
            {SIZES.map((s, i) => (
              <div key={copy.sizes[i]} className={i < f.sizes ? "ad-sz ad-on" : "ad-sz"}>
                <div className={s.variant ? `ad-mini ${s.variant}` : "ad-mini"} style={{ width: s.width, height: s.height }}>
                  <i className="ad-ml" />
                  <i className="ad-mh" />
                  <i className="ad-mh2" />
                  <i className="ad-mp" />
                  <i className="ad-mb" />
                </div>
                <small>{copy.sizes[i]}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ReplayStage>
  );
}
