import type { CSSProperties, ReactNode, Ref } from "react";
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
 * Shared frame for the case-study replays: a dark "screen" (its own colours in both themes) whose
 * box keeps the scene's aspect ratio from the first paint (no layout shift), with the scene drawn at
 * its fixed design size and scaled to the stage width in pure CSS (container units, no JS, so the
 * server-rendered markup is already the right size). Below a 420px stage it switches to `stacked`.
 *
 * Accessibility: the root is `role="img"` with `label` as its name, and the scene is `aria-hidden`, so
 * screen readers hear one stable description instead of moving text. Any component, server or client.
 * Consumers: `EngineReplay` (A1), `AdsReplay`, `JebmapReplay`, `StudioReplay` (A2 to A4).
 */
export function ReplayStage({ ref, label, size, stacked, className, children }: ReplayStageProps) {
  const narrow = stacked ?? size;
  const style: StageVars = {
    "--rs-w": size.width,
    "--rs-h": size.height,
    "--rs-sw": narrow.width,
    "--rs-sh": narrow.height,
  };
  return (
    <div ref={ref} className={className ? `rs ${className}` : "rs"} role="img" aria-label={label} style={style}>
      <div className="rs-fit" aria-hidden="true">
        <div className="rs-scene">{children}</div>
      </div>
    </div>
  );
}
