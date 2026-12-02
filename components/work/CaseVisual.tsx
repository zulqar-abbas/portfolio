import type { CaseStudy } from "@/lib/content/caseStudies";
import type { Site } from "@/lib/site/schema";
import { EngineReplay } from "./anim/EngineReplay";
import { SampleRows } from "./visuals/SampleRows";
import { StudioPlaceholder } from "./visuals/StudioPlaceholder";
import { Swatches } from "./visuals/Swatches";

/**
 * Maps a case study's `visual` slot to its visual: the replay animation where one exists
 * (`engine-anim` renders the client component `EngineReplay`, copy in `lib/site/animations.ts`), else a
 * static fallback (words from `site.visuals`). The `switch` is exhaustive with a `never` check: adding a
 * slot to `caseVisuals` without a visual here fails type-check. Server component.
 * Consumers: `CaseCard` (home cards) and `app/work/[slug]/page.tsx` (case study hero visual).
 */
export function CaseVisual({ slot, site }: { slot: CaseStudy["visual"]; site: Site }) {
  switch (slot) {
    case "engine-anim":
      return <EngineReplay />;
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
