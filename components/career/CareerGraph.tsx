"use client";

import type { AxisTick, GraphRowView } from "@/lib/career/views";
import { useCareer } from "./CareerProvider";

const pct = (n: number): string => `${n}%`;

/** Flag position: over the lead segment, else the bar start; late bars without a lead segment end-align. */
function flagStyle(r: GraphRowView): { insetInlineStart: string } | { insetInlineEnd: number } {
  if (r.leadAt !== undefined) return { insetInlineStart: pct(r.leadAt) };
  return r.side === "left" ? { insetInlineEnd: 0 } : { insetInlineStart: pct(0) };
}

/**
 * Desktop career graph (mockup `.cg-wrap`): dashed year grid, one `<button aria-pressed>` row per
 * role with an outlined (build), filled (lead) or hatched (own) bar, an optional flag above the bar,
 * a filled lead segment from `leadAt`, and the label left or right of the bar. Rows carry
 * `data-role-id` and `data-dim="true"` while a selected skill excludes them. A flag on a late bar
 * (label on the left) with no lead segment is end-aligned to the bar so it can't run past the axis. Shown by
 * `career.css` only when the career container is ≥ 760px; `data-testid="career-graph"` is used by
 * unit tests and `tests/e2e/home.spec.ts`. Client component (selection); all text arrives in props.
 */
export function CareerGraph({ rows, ticks }: { rows: GraphRowView[]; ticks: AxisTick[] }) {
  const { selectedRoleId, selectRole, isDimmed } = useCareer();
  return (
    <div className="cg-wrap" data-testid="career-graph">
      <div className="cg">
        <div className="cg-grid" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t.year} style={{ insetInlineStart: pct(t.left) }} />
          ))}
        </div>
        <div className="cg-rows">
          {rows.map((r) => {
            const selected = r.id === selectedRoleId;
            const labelStyle =
              r.side === "left"
                ? { insetInlineEnd: pct(Math.round((100 - r.left) * 100) / 100) }
                : { insetInlineStart: pct(Math.round((r.left + r.width) * 100) / 100) };
            return (
              <button
                key={r.id}
                type="button"
                className="cg-row"
                data-role-id={r.id}
                data-dim={isDimmed(r.id) ? "true" : undefined}
                aria-pressed={selected}
                onClick={() => selectRole(r.id)}
              >
                <span className="cg-lab" style={labelStyle}>
                  <b>{r.company}</b> {r.title}
                </span>
                <span
                  className="cg-bar"
                  data-kind={r.kind}
                  data-ongoing={r.ongoing ? "true" : undefined}
                  style={{ insetInlineStart: pct(r.left), width: pct(r.width) }}
                >
                  {r.leadAt !== undefined ? (
                    <i className="cg-leadpart" style={{ insetInlineStart: pct(r.leadAt) }} />
                  ) : null}
                  {r.flag !== undefined ? (
                    <em className="cg-flag" style={flagStyle(r)}>
                      {r.flag}
                    </em>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
        <div className="cg-axis" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t.year} style={{ insetInlineStart: pct(t.left) }}>
              {t.year}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
