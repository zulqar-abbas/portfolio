import type { CaseStudy } from "@/lib/content/caseStudies";
import { AdsReplay } from "./anim/AdsReplay";
import { EngineReplay } from "./anim/EngineReplay";
import { JebmapReplay } from "./anim/JebmapReplay";
import { StudioReplay } from "./anim/StudioReplay";

/**
 * Maps a case study's `visual` slot to its replay animation (`engine-anim`, `ads-anim`, `jebmap-anim`
 * and `studio-anim` render the client components `EngineReplay`, `AdsReplay`, `JebmapReplay` and
 * `StudioReplay`; copy in `lib/site/animations.ts`). The `switch` is exhaustive with a `never` check: adding a
 * slot to `caseVisuals` without a visual here fails type-check. Server component.
 * Consumers: `CaseCard` (home cards) and `app/work/[slug]/page.tsx` (case study hero visual).
 */
export function CaseVisual({ slot }: { slot: CaseStudy["visual"] }) {
  switch (slot) {
    case "engine-anim":
      return <EngineReplay />;
    case "ads-anim":
      return <AdsReplay />;
    case "jebmap-anim":
      return <JebmapReplay />;
    case "studio-anim":
      return <StudioReplay />;
    default: {
      const unhandled: never = slot;
      throw new Error(`No fallback visual for slot ${String(unhandled)}`);
    }
  }
}
