"use client";

import { Fragment, useState } from "react";
import { studioReplay as copy } from "@/lib/site/animations";
import { ReplayStage } from "./ReplayStage";
import { STUDIO_CUES, STUDIO_FINAL_FRAME, STUDIO_FINAL_MS, STUDIO_LOOP_MS, studioFrameAt } from "./studioTimeline";
import { useReplay } from "./useReplay";
import "./studio.css";

/**
 * Studio case-study replay (approved prototype `studio.html`): in the WOW Webinar window a request is
 * typed to Studio, becomes a checked proposal, only the touched parts of the live registration page
 * update (the host line is kept), and publishing asks first, on a 13 s loop. Scene authored at 720x460,
 * stacked 380x780 below a 420px stage (`ReplayStage`).
 *
 * The first render (server, no JS, reduced motion) is `STUDIO_FINAL_FRAME`: the published page with the
 * "Published" toast and the whole exchange in the chat (proposal, reply, "Publish it", confirm card), marked
 * `data-final` so `studio.css` tightens the chat to fit it (that frame only);
 * the timeline resets to the first frame only when `useReplay` starts a run (stage at least 35% visible).
 * Each frame is the pure `studioFrameAt(t)`; the cues in `STUDIO_CUES` (every typed character and every
 * step) set `t`, all through `at()` timeouts, so there is no animation-frame loop and time only moves
 * forward within a run. Words come from `studioReplay` in `lib/site/animations.ts`. Client component.
 * Consumer: `CaseVisual` (slot `studio-anim`), on the home card and the studio case study page.
 */
export function StudioReplay() {
  const [t, setT] = useState(STUDIO_FINAL_MS);
  const { ref, isFinal } = useReplay<HTMLDivElement>({
    loopMs: STUDIO_LOOP_MS,
    timeline: ({ at }) => {
      setT(0);
      STUDIO_CUES.forEach((cue) => at(cue, () => setT(cue)));
    },
  });
  const f = isFinal ? STUDIO_FINAL_FRAME : studioFrameAt(t);
  const busy = f.busy || undefined;
  const flash = f.flash || undefined;

  return (
    <ReplayStage ref={ref} label={copy.ariaLabel} size={{ width: 720, height: 460 }} stacked={{ width: 380, height: 780 }}>
      <div
        className="st-win"
        data-added={f.added || undefined}
        data-kept={f.kept || undefined}
        data-clicked={f.clicked || undefined}
        data-published={f.published || undefined}
        data-fade={f.fade || undefined}
        data-final={isFinal || undefined}
      >
        <div className="st-app">
          <div className="st-chrome">
            <span className="st-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="st-brandmark">
              <b>{copy.brand.mark}</b>
              <span>{copy.brand.name}</span>
            </span>
            <span className="st-state">{f.published ? copy.state.live : copy.state.draft}</span>
          </div>
          <div className="st-body">
            <div className="st-canvas">
              <div className="st-pg">
                <div className="st-pnav">
                  <span className="st-logo">{copy.page.logo}</span>
                  <span className="st-reg">{copy.page.register}</span>
                </div>
                <span className="st-badge">{copy.page.badge}</span>
                <div className="st-sec" data-busy={busy} data-flash={flash}>
                  <p className="st-hl" data-hidden={f.headlineHidden || undefined}>
                    {f.headline}
                  </p>
                  <p className="st-sub">{copy.page.sub}</p>
                </div>
                <div className="st-sec" data-busy={busy} data-flash={flash}>
                  <ul className="st-ben">
                    {copy.page.benefits.map((benefit) => (
                      <li key={benefit}>{benefit}</li>
                    ))}
                    <li data-new>{copy.page.addedBenefit}</li>
                  </ul>
                </div>
                <div className="st-sec">
                  <div className="st-spk">
                    <i />
                    <span>
                      <b>{copy.page.host.name}</b>
                      {copy.page.host.role}
                    </span>
                    <span className="st-pin">{copy.page.kept}</span>
                  </div>
                </div>
                <div className="st-form">
                  <span className="st-f" />
                  <span className="st-f" />
                  <span className="st-btn">{copy.page.formButton}</span>
                </div>
              </div>
            </div>
            <div className="st-chat">
              <div className="st-chat-h">
                <i />
                {copy.chat.heading}
                {f.published ? (
                  <div className="st-toast">
                    <i />
                    {copy.page.toast}
                  </div>
                ) : null}
              </div>
              <div className="st-msgs">
                <div className="st-m st-u" data-on={f.m1 || undefined}>
                  {copy.chat.request}
                </div>
                <div className="st-m st-a st-typing" data-on={f.typing || undefined}>
                  <i />
                  <i />
                  <i />
                </div>
                <div className="st-m st-a st-prop" data-on={f.m2 || undefined}>
                  <small>{copy.chat.proposal.heading}</small>
                  <div className="st-chg">
                    {copy.chat.proposal.changes.map((change) => (
                      <Fragment key={change.label}>
                        <b>{change.label}</b>
                        <span>{change.value}</span>
                      </Fragment>
                    ))}
                  </div>
                  <div className="st-checks">
                    <span data-on={f.c1 || undefined}>{copy.chat.proposal.checks[0]}</span>
                    <span data-on={f.c2 || undefined}>{copy.chat.proposal.checks[1]}</span>
                  </div>
                </div>
                <div className="st-m st-a" data-on={f.m3 || undefined}>
                  {copy.chat.done}
                </div>
                <div className="st-m st-u" data-on={f.m4 || undefined}>
                  {copy.chat.publish}
                </div>
                <div className="st-m st-a" data-on={f.m5 || undefined}>
                  {copy.chat.confirm.text}
                  <div className="st-row">
                    <span className="st-yes">{copy.chat.confirm.yes}</span>
                    <span>{copy.chat.confirm.no}</span>
                  </div>
                </div>
              </div>
              <div className="st-input">
                <span className="st-typed" data-empty={f.typed === "" || undefined}>
                  {f.typed === "" ? copy.chat.placeholder : f.typed}
                </span>
                <span className="st-send" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ReplayStage>
  );
}
