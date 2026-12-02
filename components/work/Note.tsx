import type { ReactNode } from "react";

/**
 * Small, quiet explainer note inside a case study body (e.g. the ΔE line under before/after).
 * Renders its MDX children in a muted `<p class="cs-note">`; holds no copy of its own. Server
 * component. Consumers: `mdx-components.tsx` (mapped as `<Note>`), styled in `caseStudy.css`.
 */
export function Note({ children }: { children?: ReactNode }) {
  return <p className="cs-note">{children}</p>;
}
