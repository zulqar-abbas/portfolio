"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import "./replayStage.css";

/** A scene's design size in CSS pixels (the size the prototype was authored at). */
export interface StageSize {
  width: number;
  height: number;
}

/** Props for `ReplayStage`. */
export interface ReplayStageProps {
  /** Ref from `useReplay`; its visibility gates the timeline. */
  ref?: Ref<HTMLDivElement>;
  /** Accessible description of the whole replay (from `lib/site/animations.ts`). */
  label: string;
  /** Design size of the scene, e.g. 720x460. */
  size: StageSize;
  /**
   * Design size of the prototype's stacked layout, used when the stage is narrower than 420px. Omit
   * when the prototype has no stacked layout (the wide scene is then scaled down instead). The scene's
   * own CSS switches layout with `@container replay (max-width: 419.98px)`.
   */
  stacked?: StageSize;
  /** Extra class on the stage root, e.g. to override `--rs-bg` (the stage background). */
  className?: string;
  /** The scene markup, authored at `size` (or `stacked`) and scaled to fit. */
  children: ReactNode;
}

type StageVars = CSSProperties & Record<`--rs-${"w" | "h" | "sw" | "sh"}`, number>;

/**
 * Fallback scaling for browsers without the CSS path (see `replayStage.css`). The CSS path sets the
 * sentinel `--rs-css-scale` on `.rs-fit` only inside its `@supports`; when the sentinel is missing,
 * a ResizeObserver writes `--rs-scale` = fit width / current design width (`--w`, which the stacked
 * container query may have switched). Runs in an effect, never during render; no-op otherwise.
 */
function useScaleFallback(fitRef: { current: HTMLDivElement | null }) {
  useEffect(() => {
    const fit = fitRef.current;
    if (fit === null || typeof ResizeObserver === "undefined") return;
    if (getComputedStyle(fit).getPropertyValue("--rs-css-scale").trim() !== "") return;
    const update = () => {
      const designWidth = Number.parseFloat(getComputedStyle(fit).getPropertyValue("--w"));
      if (!Number.isFinite(designWidth) || designWidth <= 0) return;
      fit.style.setProperty("--rs-scale", String(fit.clientWidth / designWidth));
    };
    const observer = new ResizeObserver(update);
    observer.observe(fit);
    update();
    return () => observer.disconnect();
  }, [fitRef]);
}

/**
 * Shared frame for the case-study replays: a dark "screen" (its own colours in both themes) whose
 * box keeps the scene's aspect ratio from the first paint (no layout shift), with the scene drawn at
 * its fixed design size and scaled to the stage width. Below a 420px stage it switches to `stacked`.
 *
 * Scaling: pure CSS (container query units + `tan(atan2())`) where supported, so the server HTML is
 * already the right size: Chrome/Edge 111+, Safari 16+, Firefox 110+. Older browsers get a client
 * fallback (ResizeObserver sets `--rs-scale` after hydration; before that the scene is unscaled and
 * clipped). Without container queries the stacked layout is skipped and the wide scene is scaled.
 *
 * Client component: the `ref` (React 19 ref-as-prop, from `useReplay`) must come from a client
 * parent; rendered from a server parent with no ref it is a static stage that never plays.
 * Accessibility: the root is `role="img"` with `label` as its name, and the scene is `aria-hidden`, so
 * screen readers hear one stable description instead of moving text.
 * Consumers: `EngineReplay` (A1), `AdsReplay`, `JebmapReplay`, `StudioReplay` (A2 to A4).
 */
export function ReplayStage({ ref, label, size, stacked, className, children }: ReplayStageProps) {
  const fitRef = useRef<HTMLDivElement | null>(null);
  useScaleFallback(fitRef);
  const narrow = stacked ?? size;
  const style: StageVars = {
    "--rs-w": size.width,
    "--rs-h": size.height,
    "--rs-sw": narrow.width,
    "--rs-sh": narrow.height,
  };
  return (
    <div ref={ref} className={className ? `rs ${className}` : "rs"} role="img" aria-label={label} style={style}>
      <div ref={fitRef} className="rs-fit" aria-hidden="true">
        <div className="rs-scene">{children}</div>
      </div>
    </div>
  );
}
