"use client";

import { Fragment, useState } from "react";
import { engineReplay as copy } from "@/lib/site/animations";
import { ReplayStage } from "./ReplayStage";
import { ENGINE_LOOP_MS, ENGINE_READY_MS, ENGINE_STEPS, engineCues, engineFrameAt, type EnginePiece } from "./engineTimeline";
import { useReplay } from "./useReplay";
import "./engine.css";

const URL_LENGTH = copy.url.length;
const CUES = engineCues(URL_LENGTH);
/** The sample brand's palette, shown as swatches once "Learning your brand" finishes. */
const SWATCHES = ["#1f3350", "#f06b4f", "#f3e6cf", "#9fd9c9"] as const;

/**
 * Engine case-study replay (approved prototype `engine-v3.html`): a WOW Webinar window where a link
 * is typed, status lines run, and a registration page builds until "Your webinar page is ready", on a
 * 9 s loop. Scene authored at 720x460, stacked 380x720 below a 420px stage (`ReplayStage`; the prototype's
 * 640 plus the reserved toast strip and the page's last rows, which used to be clipped). The "ready" toast
 * closes the status column, in its empty bottom strip, so it never covers the page being built (R47).
 *
 * The first render (server, no JS, reduced motion) is the finished page; the timeline resets to the
 * first frame only when `useReplay` starts a run (stage at least 35% visible). Each frame is the pure
 * `engineFrameAt(t)`; the timeline just sets `t` at every cue. Words come from `engineReplay` in
 * `lib/site/animations.ts`. Client component. Consumer: `CaseVisual` (slot `engine-anim`), which
 * renders it on the home card and the engine case study page.
 */
export function EngineReplay() {
  const [t, setT] = useState(ENGINE_READY_MS);
  const { ref, isFinal } = useReplay<HTMLDivElement>({
    loopMs: ENGINE_LOOP_MS,
    timeline: ({ at }) => {
      setT(0);
      CUES.forEach((cue) => at(cue, () => setT(cue)));
    },
  });
  const f = engineFrameAt(isFinal ? ENGINE_READY_MS : t, URL_LENGTH);
  const piece = (p: EnginePiece, cls: string) => `${cls} eg-piece${f.pieces.has(p) ? " eg-on" : ""}`;
  const typed = copy.url.slice(0, f.typed);
  const { page } = copy;

  return (
    <ReplayStage ref={ref} label={copy.ariaLabel} size={{ width: 720, height: 460 }} stacked={{ width: 380, height: 720 }}>
      <div
        className="eg-win"
        data-brand={f.brand || undefined}
        data-pressed={f.pressed || undefined}
        data-ready={f.ready || undefined}
        data-fade={f.fade || undefined}
      >
        <div className="eg-app">
          <div className="eg-chrome">
            <span className="eg-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="eg-brandmark">
              <b>{copy.brand.mark}</b>
              <span>{copy.brand.name}</span>
            </span>
            <span className="eg-urlbox">
              {typed === "" ? <span className="eg-placeholder">{copy.urlPlaceholder}</span> : <span className="eg-typed">{typed}</span>}
              <span className="eg-caret" />
              <span className="eg-go">{copy.go}</span>
            </span>
          </div>
          <div className="eg-body">
            <div className="eg-status">
              <div className="eg-st-h">
                {copy.statusHeading} <small>{f.ready ? copy.allDone : `${f.running} ${copy.running}`}</small>
              </div>
              {ENGINE_STEPS.map((s) => (
                <Fragment key={s.key}>
                  <div className="eg-st" data-state={f.steps[s.key]} data-wide-only={s.wideOnly || undefined}>
                    <i />
                    {copy.steps[s.key]}
                  </div>
                  {s.key === "brand" ? (
                    <div className="eg-sw">
                      {SWATCHES.map((c) => (
                        <b key={c} style={{ background: c }} />
                      ))}
                    </div>
                  ) : null}
                </Fragment>
              ))}
              {f.ready ? (
                <div className="eg-toast">
                  <i />
                  {copy.ready}
                </div>
              ) : null}
            </div>
            <div className="eg-preview">
              <div className={piece("nav", "eg-pnav")}>
                <span className="eg-logo">{page.logo}</span>
                <span className="eg-reg">{page.register}</span>
              </div>
              <span className={piece("badge", "eg-badge")}>{page.badge}</span>
              <p className={piece("hl", "eg-hl")}>{page.headline}</p>
              <p className={piece("hl", "eg-sub")}>{page.sub}</p>
              <div className={piece("hl", "eg-meta")}>
                {page.meta.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
              <div className="eg-grid2">
                <div>
                  <ul className={piece("ben", "eg-ben")}>
                    {page.benefits.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                  <div className={piece("spk", "eg-spk")}>
                    <i />
                    <span>
                      <b>{page.host.name}</b>
                      {page.host.role}
                    </span>
                  </div>
                </div>
                <div className={piece("form", "eg-form")}>
                  <div className="eg-f">{page.form.name}</div>
                  <div className="eg-f">{page.form.email}</div>
                  <div className="eg-btn">{page.form.submit}</div>
                </div>
              </div>
              <div className={piece("spk", "eg-quote")}>
                <b>{page.quote.stars}</b> {page.quote.text}
              </div>
              <div className={piece("rem", "eg-rem")}>
                <i />
                {page.reminders}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ReplayStage>
  );
}
