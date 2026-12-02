import type { Site } from "@/lib/site/schema";

type Engine = Site["visuals"]["engine-anim"];

/**
 * The "Startup check · illustration" chip laid over the engine screenshot. `ok` and `bad` lines get a
 * check or cross glyph (decorative, `aria-hidden`) plus visually hidden text from `labels`
 * (`site.labels.work.visualOk` / `visualBad`) so the meaning reaches screen readers; `plain` lines
 * get neither. Words come from `site.visuals["engine-anim"]`. Server component. Used by `CaseVisual`.
 */
export function HandoffCheck({
  title,
  lines,
  okLabel,
  badLabel,
}: {
  title: Engine["chipTitle"];
  lines: Engine["lines"];
  okLabel: string;
  badLabel: string;
}) {
  return (
    <div className="wk-chip">
      <b>{title}</b>
      {lines.map((line) => (
        <span key={line.text} className="wk-chip-line" data-kind={line.kind}>
          {line.kind === "plain" ? null : (
            <>
              <span className="wk-glyph" aria-hidden="true">{line.kind === "ok" ? "✓" : "✕"}</span>
              <span className="wk-sr">{line.kind === "ok" ? okLabel : badLabel}</span>
            </>
          )}
          {line.text}
        </span>
      ))}
    </div>
  );
}
