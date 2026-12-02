import { Section } from "@/components/ui/Section";
import { CaseCard } from "@/components/work/CaseCard";
import type { CaseStudy } from "@/lib/content/caseStudies";
import { anchors } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";

/**
 * "Selected work" section (`id="work"`, the header link target), straight after the hero numbers row (the
 * hero has no bottom padding, so this section keeps its top spacing): heading/intro from `site.sections.work`,
 * then a 2x2 gallery of `CaseCard`s in the order given (the loader sorts by `order`; one column under 900px).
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
