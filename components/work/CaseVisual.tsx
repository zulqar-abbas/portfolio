import type { CaseStudy } from "@/lib/content/caseStudies";
import type { Site } from "@/lib/site/schema";
import { HandoffCheck } from "./visuals/HandoffCheck";
import { SampleRows } from "./visuals/SampleRows";
import { StudioPlaceholder } from "./visuals/StudioPlaceholder";
import { Swatches } from "./visuals/Swatches";
import { WowScreenshot } from "./visuals/WowScreenshot";

/**
 * Maps a case study's `visual` slot to its static fallback. The `switch` is exhaustive with a `never`
 * check: adding a slot to `caseVisuals` without a fallback here fails type-check. Animations replace
 * these fallbacks later. All words come from `site.visuals` / `site.labels.work`. Server component.
 * Consumers: `CaseCard` (home cards) and `app/work/[slug]/page.tsx` (case study hero visual).
 */
export function CaseVisual({ slot, site }: { slot: CaseStudy["visual"]; site: Site }) {
  switch (slot) {
    case "engine-anim": {
      const v = site.visuals["engine-anim"];
      return (
        <div className="wk-stack">
          <WowScreenshot alt={v.imageAlt} />
          <HandoffCheck
            title={v.chipTitle}
            lines={v.lines}
            okLabel={site.labels.work.visualOk}
            badLabel={site.labels.work.visualBad}
          />
        </div>
      );
    }
    case "ads-anim":
      return <Swatches {...site.visuals["ads-anim"]} />;
    case "jebmap-anim":
      return <SampleRows {...site.visuals["jebmap-anim"]} />;
    case "studio-anim":
      return <StudioPlaceholder {...site.visuals["studio-anim"]} />;
    default: {
      const unhandled: never = slot;
      throw new Error(`No fallback visual for slot ${String(unhandled)}`);
    }
  }
}
