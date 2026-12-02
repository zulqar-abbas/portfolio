import type { Site } from "@/lib/site/schema";

type Jeb = Site["visuals"]["jebmap-anim"];

/**
 * JebMap fallback: corner "Sample data" label plus three transaction rows (title, detail, amount)
 * from `site.visuals["jebmap-anim"]`. Server component. Used by `CaseVisual`.
 */
export function SampleRows({ label, rows }: Jeb) {
  return (
    <>
      <span className="wk-samp">{label}</span>
      <div className="wk-rows">
        {rows.map((r) => (
          <div key={r.title}>
            <span>
              {r.title}
              <br />
              <small>{r.detail}</small>
            </span>
            <span className="wk-amt">{r.amount}</span>
          </div>
        ))}
      </div>
    </>
  );
}
