import type { ReactNode } from "react";
import { site } from "@/lib/site/data";

/**
 * Two-column before/after wrapper (mockup `.ba`). Holds `<Before>` and `<After>` in MDX. Stacks to one
 * column on narrow screens. Server component. Consumers: `mdx-components.tsx`.
 */
export function BeforeAfter({ children }: { children?: ReactNode }) {
  return <div className="cs-ba">{children}</div>;
}

/** "Before" column: heading from `site.labels.caseStudy.before`, Markdown list as children. */
export function Before({ children }: { children?: ReactNode }) {
  return (
    <div className="cs-before">
      <h3>{site.labels.caseStudy.before}</h3>
      {children}
    </div>
  );
}

/** "After" column: heading from `site.labels.caseStudy.after`, Markdown list as children. */
export function After({ children }: { children?: ReactNode }) {
  return (
    <div className="cs-after">
      <h3>{site.labels.caseStudy.after}</h3>
      {children}
    </div>
  );
}
