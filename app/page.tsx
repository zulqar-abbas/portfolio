import { CareerProvider } from "@/components/career/CareerProvider";
import { CareerSection } from "@/components/career/CareerSection";
import { ContractSection } from "@/components/contract/ContractSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { currentYearMonth } from "@/lib/career/now";
import { site } from "@/lib/site/data";

/**
 * Placeholder home page (Task 8 builds the real one). Temporarily renders the career graph, skills
 * and contract sections for Task 6's visual check. `now` is computed once at build time (R8); the
 * career and skills sections share one `CareerProvider` so a selected skill dims career rows.
 */
export default function HomePage() {
  const now = currentYearMonth();
  return (
    <main>
      <CareerProvider defaultRoleId={site.career.defaultRoleId}>
        <CareerSection site={site} now={now} />
        <SkillsSection site={site} />
      </CareerProvider>
      <ContractSection site={site} />
    </main>
  );
}
