import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { anchors } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";
import "./whatIDo.css";

/**
 * "What I do" home section (R2 prototype `.svc`; `id="services"`, the header "What I do" target), right after
 * Selected work (order in `app/page.tsx`). Heading and intro from `site.sections.whatIDo`.
 * Four rows separated by hairlines, each a 12-column grid: mono accent number, `<h3>` title (row 01 adds the
 * "Core" tag from `service.tag`, after a real space so assistive tech doesn't read "AI-nativeCore"), description, and the proof line with a left border. Then the solid
 * "Tell me what you're building" mailto pill (`site.whatIDo.cta`). Stacks under 900px. `flush` removes the top
 * padding, as the prototype does. Server component. Styles in `whatIDo.css`. Consumer: `app/page.tsx`.
 */
export function WhatIDo() {
  const { services, cta } = site.whatIDo;
  const { heading, intro } = site.sections.whatIDo;
  return (
    <Section id={anchors.services} heading={heading} intro={intro} flush>
      <div className="svc" data-section="what-i-do">
        {services.map((s) => (
          <div className="grid12 srow" key={s.number}>
            <span className="n">{s.number}</span>
            <h3>
              {s.heading}
              {s.tag !== undefined ? (
                <>
                  {" "}
                  <span className="core">{s.tag}</span>
                </>
              ) : null}
            </h3>
            <p>{s.body}</p>
            <span className="pf">{s.proof}</span>
          </div>
        ))}
      </div>
      <div className="svc-cta">
        <Button href={`mailto:${site.email}`}>{cta}</Button>
      </div>
    </Section>
  );
}
