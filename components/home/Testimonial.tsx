import type { Site } from "@/lib/site/schema";
import "./home.css";

/**
 * Testimonial block (mockup `.quote`). Returns `null` when `testimonial` is undefined, which is the
 * case until a real quote exists (R6): no empty box. When present it renders a `data-section="testimonial"`
 * figure that tests use as the stable hook. Server component. Consumer: `app/page.tsx` (passes `site.testimonial`).
 */
export function Testimonial({ testimonial }: { testimonial: Site["testimonial"] }) {
  if (testimonial === undefined) return null;
  return (
    <section className="hm-in hm-quote-sec" data-section="testimonial">
      <figure className="hm-quote">
        <blockquote>{testimonial.quote}</blockquote>
        <figcaption>
          <b>{testimonial.name}</b>
          <span>{testimonial.role}</span>
        </figcaption>
      </figure>
    </section>
  );
}
