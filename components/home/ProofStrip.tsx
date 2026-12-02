import { site } from "@/lib/site/data";
import "./home.css";

/**
 * Full-width proof band under the hero (mockup `.strip`): one bold line and one muted detail per
 * `site.proof` item, 4 columns on desktop, 2 then 1 on narrow screens. Server component.
 * Consumer: `app/page.tsx`.
 */
export function ProofStrip() {
  return (
    <section className="hm-strip" aria-label={site.labels.home.proofAria} data-section="proof">
      <div className="hm-in">
        <ul>
          {site.proof.map((item) => (
            <li key={item.title}>
              <b>{item.title}</b>
              <span>{item.detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
