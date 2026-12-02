import type { CaseStudy } from "@/lib/content/caseStudies";
import { site } from "@/lib/site/data";

/**
 * Footer of a case study page (R14): an "All work" link (`labels.allWork`) to `/#work`, and a
 * "Next case study" link (`labels.nextCaseStudy`) to the study after `currentSlug` by `order` among
 * ALL published studies, wrapping to the first. Href
 * is `/work/<slug>/` when that study has a page, else the home card anchor `/#<slug>`. `studies` must
 * be the sorted output of `loadCaseStudies()`. Renders only the back link if there is no other study.
 * Labels come from `site.labels.caseStudy`; the `<nav>` is labelled by `moreWorkAria` so it is
 * distinguishable from the header and footer navs.
 * Server component. Consumers: `app/work/[slug]/page.tsx`.
 */
export function NextStudy({ studies, currentSlug }: { studies: readonly CaseStudy[]; currentSlug: string }) {
  const index = studies.findIndex((s) => s.slug === currentSlug);
  const next = studies.length > 1 && index >= 0 ? studies[(index + 1) % studies.length] : undefined;
  const labels = site.labels.caseStudy;
  return (
    <nav className="cs-next" aria-label={labels.moreWorkAria}>
      <a className="cs-back-link" href="/#work">
        {labels.allWork}
      </a>
      {next ? (
        <a className="cs-next-link" href={next.hasPage ? `/work/${next.slug}/` : `/#${next.slug}`}>
          <small>{labels.nextCaseStudy}</small>
          {next.title}
        </a>
      ) : null}
    </nav>
  );
}
