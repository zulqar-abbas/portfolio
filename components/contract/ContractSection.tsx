import { Section } from "@/components/ui/Section";
import type { Site } from "@/lib/site/schema";
import { Recognition } from "./Recognition";
import { WorkingContract } from "./WorkingContract";
import "./contract.css";

/**
 * Home-page "Working with me" section (server component): heading/intro from
 * `site.sections.contract`, the client `WorkingContract` card (gets only `site.contract` and
 * `site.labels.contract`), then the server `Recognition` strip. No provider needed.
 * Consumers: `app/page.tsx` (Task 8).
 */
export function ContractSection({ site }: { site: Site }) {
  return (
    <Section id="contract" heading={site.sections.contract.heading} intro={site.sections.contract.intro}>
      <div className="ct-root">
        <WorkingContract contract={site.contract} labels={site.labels.contract} />
        <Recognition items={site.recognition} />
      </div>
    </Section>
  );
}
