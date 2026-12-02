"use client";

import type { AxisTick, ListRowView } from "@/lib/career/views";
import { useCareer } from "./CareerProvider";

const pct = (n: number): string => `${n}%`;

/**
 * Phone career list (mockup `.cg-list`): one `<button aria-pressed>` per role with company, year span,
 * title and a thin to-scale track, then the first and last axis years. Rows carry `data-role-id` and
 * `data-dim="true"` like the graph. Shown by `career.css` only when the career container is < 760px (phones and tablets);
 * `data-testid="career-list"` is used by unit tests and `tests/e2e/home.spec.ts`. Client component (selection).
 */
export function CareerList({ rows, ticks }: { rows: ListRowView[]; ticks: AxisTick[] }) {
  const { selectedRoleId, selectRole, isDimmed } = useCareer();
  const first = ticks[0];
  const last = ticks[ticks.length - 1];
  return (
    <div className="cg-list" data-testid="career-list">
      {rows.map((r) => (
        <button
          key={r.id}
          type="button"
          className="cg-li"
          data-role-id={r.id}
          data-dim={isDimmed(r.id) ? "true" : undefined}
          aria-pressed={r.id === selectedRoleId}
          onClick={() => selectRole(r.id)}
        >
          <span className="cg-li-top">
            <b>{r.company}</b>
            <span className="cg-li-years">{r.years}</span>
          </span>
          <span className="cg-li-title">{r.title}</span>
          <span className="cg-trk" aria-hidden="true">
            <i className="cg-bar" data-kind={r.kind} style={{ insetInlineStart: pct(r.left), width: pct(r.width) }} />
          </span>
        </button>
      ))}
      {first !== undefined && last !== undefined ? (
        <div className="cg-trk-axis" aria-hidden="true">
          <span>{first.year}</span>
          <span>{last.year}</span>
        </div>
      ) : null}
    </div>
  );
}
