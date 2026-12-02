import type { Site } from "@/lib/site/schema";

type Ads = Site["visuals"]["ads-anim"];

/**
 * Ads fallback: corner label plus three colour swatches (brand, before, after). Colours and labels
 * come from `site.visuals["ads-anim"]`; the swatch colour is the data itself, so it is set inline.
 * Server component. Used by `CaseVisual`.
 */
export function Swatches({ label, swatches }: Ads) {
  return (
    <>
      <span className="wk-samp">{label}</span>
      <div className="wk-swatches">
        {swatches.map((s) => (
          <div key={s.label} className="wk-sw">
            <i style={{ background: s.color }} />
            {s.label}
          </div>
        ))}
      </div>
    </>
  );
}
