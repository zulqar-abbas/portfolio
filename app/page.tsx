import { CareerProvider } from "@/components/career/CareerProvider";
import { CareerSection } from "@/components/career/CareerSection";
import { CaseCard } from "@/components/work/CaseCard";
import { Section } from "@/components/ui/Section";
import { ContractSection } from "@/components/contract/ContractSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { currentYearMonth } from "@/lib/career/now";
import { loadCaseStudies } from "@/lib/content/caseStudies";
import { site } from "@/lib/site/data";

/**
 * Placeholder home page (Task 8 builds the real one). Temporarily renders the work cards (Task 7), career graph, skills
 * and contract sections for visual checks. `now` is computed once at build time (R8); the
 * career and skills sections share one `CareerProvider` so a selected skill dims career rows.
 */
export default function HomePage() {
  const now = currentYearMonth();
  const studies = loadCaseStudies();
  return (
    <main>
      <Section id="work" heading={site.sections.work.heading} intro={site.sections.work.intro}>
        <div className="wk-cases">
          {studies.map((study) => (
            <CaseCard key={study.slug} study={study} />
          ))}
        </div>
      </Section>
      <CareerProvider defaultRoleId={site.career.defaultRoleId}>
        <CareerSection site={site} now={now} />
        <SkillsSection site={site} />
      </CareerProvider>
      <ContractSection site={site} />
    </main>
  );
}
