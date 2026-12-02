import type { Site } from "@/lib/site/schema";

type Studio = Site["visuals"]["studio-anim"];

/**
 * Studio fallback until its animation exists: corner "Illustration" label and a calm card holding
 * the placeholder lines from `site.visuals["studio-anim"]`. Server component. Used by `CaseVisual`.
 */
export function StudioPlaceholder({ label, lines }: Studio) {
  return (
    <>
      <span className="wk-samp">{label}</span>
      <div className="wk-note">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </>
  );
}
