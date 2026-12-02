"use client";

import { useState, type CSSProperties } from "react";
import { Fraunces, Outfit } from "next/font/google";
import { jebmapReplay as copy } from "@/lib/site/animations";
import { ReplayStage } from "./ReplayStage";
import { JEB_CUES, JEB_FINAL_MS, JEB_LOOP_MS, jebFrameAt, type FileStatus, type PhaseStatus } from "./jebmapTimeline";
import { useReplay } from "./useReplay";
import "./jebmap.css";

/**
 * JebMap's own faces, loaded only by this module (so only pages that render the replay get the CSS).
 * Latin subset and only what the prototype uses: Fraunces at weight 600 (brand, headings, KPI numbers),
 * static instance with no optical-size axis; Outfit is variable (the scene uses 400 to 700, statics
 * would save almost nothing). `preload: false` so the files never compete with LCP; they are fetched
 * when the stage first paints text.
 */
const fraunces = Fraunces({ weight: "600", subsets: ["latin"], display: "swap", preload: false, variable: "--font-fraunces" });
const outfit = Outfit({ subsets: ["latin"], weight: "variable", display: "swap", preload: false, variable: "--font-outfit" });

/** Colour of each statement's logo mark (matches `copy.files`). Decorative, not copy. */
const FILE_COLOURS = ["#1a7a4c", "#6b2b8a", "#c43a50"] as const;
/** Amount and chip colour family per activity row (matches `copy.activity.rows`). */
const ROW_KINDS = [
  { amt: "out", chip: "out" },
  { amt: "in", chip: "in" },
  { amt: "tr", chip: "tr" },
  { amt: "out", chip: "cash" },
  { amt: "out", chip: "out" },
] as const;
/** Bar fill (percent of the track) and colour per "where the money went" row (matches `copy.dashboard.where.bars`). */
const BARS = [
  { width: 92, colour: "#FE7268" },
  { width: 70, colour: "#fd9a8f" },
  { width: 48, colour: "#feb5ad" },
  { width: 34, colour: "#fecdc8" },
] as const;
/** Heights (percent) of the "spending by day" bars; index 9 is the highlighted day. */
const DAYS = [30, 52, 24, 40, 68, 35, 20, 46, 58, 92, 38, 27, 50, 33] as const;
const HIGHLIGHT_DAY = 9;
/** Nav item keys in display order (match `copy.nav`). */
const NAV = ["upload", "activity", "home"] as const;

/** Compile-time guard: resolves to `true` only when both tuples have the same length. */
type SameLength<A extends readonly unknown[], B extends readonly unknown[]> = A["length"] extends B["length"]
  ? B["length"] extends A["length"]
    ? true
    : never
  : never;
const LENGTHS_MATCH: [
  SameLength<typeof FILE_COLOURS, typeof copy.files>,
  SameLength<typeof ROW_KINDS, typeof copy.activity.rows>,
  SameLength<typeof BARS, typeof copy.dashboard.where.bars>,
] = [true, true, true];
void LENGTHS_MATCH;

function barStyle(width: number, colour: string): CSSProperties & Record<"--w", string> {
  return { "--w": `${width}%`, background: colour };
}

function dayStyle(height: number, index: number): CSSProperties & Record<"--h", string> {
  return { "--h": `${height}%`, transitionDelay: `${index * 30}ms` };
}

function fileText(status: FileStatus, ok: string): string {
  if (status === "ok") return ok;
  return status === "reading" ? copy.fileStatus.reading : copy.fileStatus.uploading;
}

function phaseText(status: PhaseStatus, index: number): string {
  const phase = copy.phases[index];
  return status === "done" ? phase.done : phase.active;
}

/**
 * JebMap case-study replay (approved prototype `jebmap.html`, in JebMap's own look: Fraunces + Outfit,
 * indigo): three made-up statements are uploaded and checked, raw bank lines become clean names with
 * category chips, a plain-English rule makes an ATM withdrawal cash, then the dashboard appears, on an
 * 11 s loop. Scene authored at 720x460, stacked 380x760 below a 420px stage (`ReplayStage`). The "Every
 * rupee explained" toast sits in the free right side of the top bar, never over the dashboard (R47).
 *
 * The first render (server, no JS, reduced motion) is the finished dashboard with the "Every rupee
 * explained" toast; the timeline resets to the first frame only when `useReplay` starts a run (stage at
 * least 35% visible). Each frame is the pure `jebFrameAt(t)`; the cues in `JEB_CUES` set `t`. Words
 * come from `jebmapReplay` in `lib/site/animations.ts`; fonts are loaded here (see above). Client component.
 * Consumer: `CaseVisual` (slot `jebmap-anim`), on the home card and the jebmap case study page.
 */
export function JebmapReplay() {
  const [t, setT] = useState(JEB_FINAL_MS);
  const { ref, isFinal } = useReplay<HTMLDivElement>({
    loopMs: JEB_LOOP_MS,
    timeline: ({ at }) => {
      setT(0);
      JEB_CUES.forEach((cue) => at(cue, () => setT(cue)));
    },
  });
  const f = jebFrameAt(isFinal ? JEB_FINAL_MS : t);

  return (
    <ReplayStage
      ref={ref}
      label={copy.ariaLabel}
      size={{ width: 720, height: 460 }}
      stacked={{ width: 380, height: 760 }}
      className={`jm-stage ${fraunces.variable} ${outfit.variable}`}
    >
      <div
        className="jm-sc"
        data-pressed={f.pressed || undefined}
        data-ai={f.ai || undefined}
        data-ruled={f.ruled || undefined}
        data-dash={f.dash || undefined}
        data-ready={f.ready || undefined}
        data-fade={f.fade || undefined}
      >
        <div className="jm-app">
          <div className="jm-chrome">
            <span className="jm-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="jm-brand">{copy.brand}</span>
            <span className="jm-nav">
              {NAV.map((key) => (
                <span key={key} data-on={f.nav === key || undefined}>
                  {copy.nav[key]}
                </span>
              ))}
            </span>
            <div className="jm-toast">
              <i />
              {copy.ready}
            </div>
          </div>
          <div className="jm-body">
            <div className="jm-rail">
              <h5>{copy.rail.heading}</h5>
              <span className="jm-choose">{copy.rail.choose}</span>
              {copy.files.map((file, i) => (
                <div key={file.name} className="jm-file" data-on={f.files[i] !== "hidden" || undefined} data-ok={f.files[i] === "ok" || undefined}>
                  <span className="jm-mk" style={{ background: FILE_COLOURS[i] }}>
                    {file.mark}
                  </span>
                  <span>
                    <b>{file.name}</b>
                    <small>{fileText(f.files[i], file.ok)}</small>
                  </span>
                </div>
              ))}
              <div className="jm-phases">
                <h5>{copy.rail.aiHeading}</h5>
                {copy.phases.map((phase, i) => (
                  <div key={phase.done} className="jm-ph" data-status={f.phases[i]} data-hide={i === 2 || undefined}>
                    <i />
                    <span>{phaseText(f.phases[i], i)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="jm-main">
              <div className="jm-scene jm-rows-scene">
                <h4>{copy.activity.heading}</h4>
                {copy.activity.rows.map((row, i) => (
                  <div key={row.raw} className="jm-row" data-named={f.named[i] || undefined} data-placed={f.placed[i] || undefined} data-hide={i === 4 || undefined}>
                    <span className="jm-raw">{row.raw}</span>
                    <span className="jm-clean">{row.clean}</span>
                    <span className={`jm-amt jm-${ROW_KINDS[i].amt}`}>{row.amount}</span>
                    <span className={`jm-chip jm-${ROW_KINDS[i].chip}`}>{row.chip}</span>
                  </div>
                ))}
                <span className="jm-rule">
                  {copy.activity.rule.prefix} <b>{copy.activity.rule.text}</b>
                </span>
              </div>
              <div className="jm-scene jm-dash-scene">
                <h4>{copy.dashboard.heading}</h4>
                <div className="jm-kpis">
                  {copy.dashboard.kpis.map((kpi) => (
                    <div key={kpi.label} className="jm-kpi">
                      <small>{kpi.label}</small>
                      <b>{kpi.value}</b>
                    </div>
                  ))}
                </div>
                <div className="jm-dgrid">
                  <div className="jm-dcard">
                    <small>{copy.dashboard.where.heading}</small>
                    {copy.dashboard.where.bars.map((bar, i) => (
                      <div key={bar.label} className="jm-bar">
                        <span>{bar.label}</span>
                        <i style={barStyle(BARS[i].width, BARS[i].colour)} />
                        <span>{bar.amount}</span>
                      </div>
                    ))}
                  </div>
                  <div className="jm-dcard jm-pay">
                    <small>{copy.dashboard.left.heading}</small>
                    <b>{copy.dashboard.left.value}</b>
                    <div className="jm-track">
                      <i />
                    </div>
                    <span>{copy.dashboard.left.note}</span>
                  </div>
                </div>
                <div className="jm-days">
                  <small>{copy.dashboard.days}</small>
                  <div className="jm-daybars">
                    {DAYS.map((h, i) => (
                      <i key={i} data-hi={i === HIGHLIGHT_DAY || undefined} style={dayStyle(h, i)} />
                    ))}
                  </div>
                </div>
              </div>
              <span className="jm-samp">{copy.sample}</span>
            </div>
          </div>
        </div>
      </div>
    </ReplayStage>
  );
}
