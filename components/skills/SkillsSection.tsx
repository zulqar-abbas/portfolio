import { Section } from "@/components/ui/Section";
import { buildSkillViews } from "@/lib/career/views";
import type { Site } from "@/lib/site/schema";
import { SkillReceipts } from "./SkillReceipts";
import "./skills.css";

/**
 * Home-page "Skills, with receipts" section (server component). Heading/intro from
 * `site.sections.skills`; builds slim chip groups with `buildSkillViews(site)` and hands them, plus
 * `site.labels.skills`, to the client `SkillReceipts`. Must render inside the SAME `CareerProvider` as
 * `CareerSection` so a selected skill dims the career rows. Consumers: `app/page.tsx` (Task 8).
 */
export function SkillsSection({ site }: { site: Site }) {
  return (
    <Section id="skills" heading={site.sections.skills.heading} intro={site.sections.skills.intro}>
      <SkillReceipts groups={buildSkillViews(site)} labels={site.labels.skills} />
    </Section>
  );
}
