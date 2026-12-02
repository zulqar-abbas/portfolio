import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { anchors } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";
import { WhatIDoCore } from "./WhatIDoCore";
import { WhatIDoNumbers } from "./WhatIDoNumbers";
import "./whatIDo.css";

/**
 * "What I do" home section (R1 §1; `id="services"`, the header "What I do" target), placed after the proof strip and before Selected work.
 * Heading and intro from `site.sections.whatIDo`; the rest from `site.whatIDo`: three number cards
 * (`WhatIDoNumbers`), the core service card with its dark setup panel (`WhatIDoCore`), three service cards
 * (02/03/04) with a result-style proof line, and the CTA: a primary `mailto:` pill to `site.email`, then the
 * address as plain text. Server component, no JS needed (chip hints work by CSS focus/hover, see
 * `WhatIDoNumbers`). Layout and theming in `whatIDo.css` (container `wd`). Consumer: `app/page.tsx`.
 */
export function WhatIDo() {
  const data = site.whatIDo;
  const { heading, intro } = site.sections.whatIDo;
  return (
    <Section id={anchors.services} heading={heading} intro={intro}>
      <div className="wd" data-section="what-i-do">
        <WhatIDoNumbers data={data} />
        <WhatIDoCore core={data.core} email={site.email} />
        <div className="wd-three">
          {data.services.map((s) => (
            <article key={s.number}>
              <p className="wd-n">{s.number}</p>
              <h3>{s.heading}</h3>
              <p>{s.body}</p>
              <p className="wd-result">{s.proof}</p>
            </article>
          ))}
        </div>
        <div className="wd-cta">
          <Button href={`mailto:${site.email}`}>{data.cta}</Button>
          <span className="wd-cta-addr">{site.email}</span>
        </div>
      </div>
    </Section>
  );
}
