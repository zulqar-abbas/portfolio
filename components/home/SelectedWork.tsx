import { Section } from "@/components/ui/Section";
import { CaseCard } from "@/components/work/CaseCard";
import type { CaseStudy } from "@/lib/content/caseStudies";
import { anchors } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";

/**
 * "Selected work" section (`id="work"`, the header link target): heading/intro from
 * `site.sections.work`, then one `CaseCard` per study in the order given (the loader sorts by `order`).
 * Server component. Consumer: `app/page.tsx`.
 */
export function SelectedWork({ studies }: { studies: readonly CaseStudy[] }) {
  return (
    <Section id={anchors.work} heading={site.sections.work.heading} intro={site.sections.work.intro}>
      <div className="wk-cases" data-section="work">
        {studies.map((study) => (
          <CaseCard key={study.slug} study={study} />
        ))}
      </div>
    </Section>
  );
}
