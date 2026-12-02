import { Section } from "@/components/ui/Section";
import { anchors } from "@/lib/site/anchors";
import type { Site } from "@/lib/site/schema";
import { Recognition } from "./Recognition";
import { WorkingContract } from "./WorkingContract";
import "./contract.css";

/**
 * Home-page "Working with me" section (server component; `id="how"`, the header target): heading/intro from
 * `site.sections.contract`, the client `WorkingContract` card (gets only `site.contract` and
 * `site.labels.contract`), then the server `Recognition` strip. No provider needed.
 * Consumers: `app/page.tsx`.
 */
export function ContractSection({ site }: { site: Site }) {
  return (
    <Section id={anchors.how} heading={site.sections.contract.heading} intro={site.sections.contract.intro} flush>
      <div className="ct-root">
        <WorkingContract contract={site.contract} labels={site.labels.contract} />
        <Recognition items={site.recognition} />
      </div>
    </Section>
  );
}
