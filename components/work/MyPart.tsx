import type { ReactNode } from "react";

/**
 * "My part" callout (mockup `.role`): soft-background box around Markdown paragraphs. The paragraphs
 * keep the `cs-p` class from the MDX map. Server component. Consumers: `mdx-components.tsx`.
 */
export function MyPart({ children }: { children?: ReactNode }) {
  return <div className="cs-mypart">{children}</div>;
}
