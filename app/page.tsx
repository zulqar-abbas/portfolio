import { CareerProvider } from "@/components/career/CareerProvider";
import { CareerSection } from "@/components/career/CareerSection";
import { ContractSection } from "@/components/contract/ContractSection";
import { Hero } from "@/components/home/Hero";
import { NotesTeaser, type NoteTeaser } from "@/components/home/NotesTeaser";
import { ProofStrip } from "@/components/home/ProofStrip";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Testimonial } from "@/components/home/Testimonial";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { currentYearMonth } from "@/lib/career/now";
import { loadCaseStudies } from "@/lib/content/caseStudies";
import { site } from "@/lib/site/data";

/** There is no notes data yet (R6), so the teaser renders nothing. */
const notes: readonly NoteTeaser[] = [];

/**
 * Home page (spec §7 order). Header and footer come from `app/layout.tsx`; this renders Hero, proof
 * strip, selected work, career graph + skills (inside ONE `CareerProvider` so a selected skill dims
 * career rows), working-with-me + recognition, then the testimonial and notes teaser, both hidden
 * until real data exists. `now` is computed once at build time (R8) and passed down.
 */
export default function HomePage() {
  const now = currentYearMonth();
  return (
    <main>
      <Hero />
      <ProofStrip />
      <SelectedWork studies={loadCaseStudies()} />
      <CareerProvider defaultRoleId={site.career.defaultRoleId}>
        <CareerSection site={site} now={now} />
        <SkillsSection site={site} />
      </CareerProvider>
      <ContractSection site={site} />
      <Testimonial testimonial={site.testimonial} />
      <NotesTeaser notes={notes} />
    </main>
  );
}
