import type { CareerRowView } from "@/lib/career/views";

/** The two captions of an open row, from `site.labels.career`. */
export interface CareerRowLabels {
  walkedInto: string;
  leftBehind: string;
}

/**
 * A percentage of the career axis as a CSS length (`12.5` → `"12.5%"`). Used for bar insets/widths here and
 * for the year-tick insets in `CareerSection`.
 */
export const pct = (n: number): string => `${n}%`;

/**
 * One career role as a native `<details>` row (R2 prototype `.row`, server component, no JS). The `<summary>`
 * holds company (+ flag in mono accent), title and date span on columns 1-4, the to-scale track on columns
 * 5-11 (`aria-hidden`; the dates are in the text) and a CSS +/− glyph on column 12 (`aria-hidden`; the
 * `<details>` element carries the expanded state). The body shows "Walked into" / "Left behind". `row.open`
 * sets the server-rendered `open` attribute (only the default role). Spaces between the summary's parts are
 * real text nodes so screen readers don't run "WOW AIReports to the CTO" together; flex layout ignores them.
 * Rows carry `data-role-id` (tests and e2e use it). The summary is an R2c cursor snap target (`data-cursor="snap"`). Styles in `./career.css`. Consumer: `CareerSection`.
 */
export function CareerRow({ row, labels }: { row: CareerRowView; labels: CareerRowLabels }) {
  return (
    <details className="cr-row" open={row.open} data-role-id={row.id}>
      <summary data-cursor="snap">
        <span className="cr-who">
          <b>{row.company}</b>{" "}
          {row.flag !== undefined ? <span className="cr-flag">{row.flag}</span> : null}{" "}
          <span className="cr-title">{row.title}</span> <small>{row.range}</small>
        </span>
        <span className="cr-track" aria-hidden="true">
          {row.bars.map((b) => (
            <i
              key={`${b.kind}-${b.left}`}
              className="cr-b"
              data-kind={b.kind}
              style={{ insetInlineStart: pct(b.left), width: pct(b.width) }}
            />
          ))}
        </span>
        <span className="cr-plus" aria-hidden="true" />
      </summary>
      <div className="cr-more">
        <div>
          <span className="cr-label">{labels.walkedInto}</span>
          <p>{row.walkedInto}</p>
        </div>
        <div>
          <span className="cr-label">{labels.leftBehind}</span>
          <p>{row.leftBehind}</p>
        </div>
      </div>
    </details>
  );
}
