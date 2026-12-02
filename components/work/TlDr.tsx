import { site } from "@/lib/site/data";

/**
 * "In 30 seconds" box (mockup `.tldr`): heading from `site.labels.caseStudy.tldrHeading`, one `<li>`
 * per item. Stable test hook `data-testid="tldr"`. Server component. Consumers: `app/work/[slug]/page.tsx`.
 */
export function TlDr({ items }: { items: readonly string[] }) {
  return (
    <div className="cs-tldr" data-testid="tldr">
      <b>{site.labels.caseStudy.tldrHeading}</b>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
