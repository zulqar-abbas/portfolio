import { anchors } from "@/lib/site/anchors";
import type { Site } from "@/lib/site/schema";
import { Recognition } from "./Recognition";
import { WorkingContract } from "./WorkingContract";
import "./contract.css";

/**
 * Home-page "Working with me" section (server component; `id="how"`, the header target). Unlike the other
 * sections it does not use the shared `Section` head: in the prototype the heading and intro are the sticky
 * left column of the contract layout, so `WorkingContract` renders them (copy from `site.sections.contract`).
 * Then the server `Recognition` row. Flush: no top spacing, like the prototype.
 * Consumer: `app/page.tsx`.
 */
export function ContractSection({ site }: { site: Site }) {
  const { heading, intro } = site.sections.contract;
  return (
    <section id={anchors.how} className="wrap sec flush">
      <WorkingContract contract={site.contract} labels={site.labels.contract} heading={heading} intro={intro} />
      <Recognition items={site.recognition} />
    </section>
  );
}
