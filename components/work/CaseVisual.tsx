import type { CaseStudy } from "@/lib/content/caseStudies";
import type { Site } from "@/lib/site/schema";
import { AdsReplay } from "./anim/AdsReplay";
import { EngineReplay } from "./anim/EngineReplay";
import { JebmapReplay } from "./anim/JebmapReplay";
import { StudioPlaceholder } from "./visuals/StudioPlaceholder";

/**
 * Maps a case study's `visual` slot to its visual: the replay animation where one exists
 * (`engine-anim`, `ads-anim` and `jebmap-anim` render the client components `EngineReplay`, `AdsReplay`
 * and `JebmapReplay`, copy in `lib/site/animations.ts`), else a
 * static fallback (words from `site.visuals`). The `switch` is exhaustive with a `never` check: adding a
 * slot to `caseVisuals` without a visual here fails type-check. Server component.
 * Consumers: `CaseCard` (home cards) and `app/work/[slug]/page.tsx` (case study hero visual).
 */
export function CaseVisual({ slot, site }: { slot: CaseStudy["visual"]; site: Site }) {
  switch (slot) {
    case "engine-anim":
      return <EngineReplay />;
    case "ads-anim":
      return <AdsReplay />;
    case "jebmap-anim":
      return <JebmapReplay />;
    case "studio-anim":
      return <StudioPlaceholder {...site.visuals["studio-anim"]} />;
    default: {
      const unhandled: never = slot;
      throw new Error(`No fallback visual for slot ${String(unhandled)}`);
    }
  }
}
