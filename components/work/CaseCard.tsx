import type { CaseStudy } from "@/lib/content/caseStudies";
import { site } from "@/lib/site/data";
import { CaseVisual } from "./CaseVisual";
import "./work.css";

/**
 * One "Selected work" gallery cell (R2 prototype `.case`): the live replay on a dark rounded stage
 * (`.wk-vis`, aspect ratio 1.56, natural height under 520px where the replay stacks), then, under it, the
 * mono kicker, the `<h3>` title, ONE result line (`study.outcome`, accent left bar) and, only when
 * `study.hasPage`, the "Read the case study" link to `/work/<slug>/`. No card background: the section's
 * only card is the Stack. Root has `id={slug}` so the case study page's "Next case study" link can target
 * `/#<slug>` (R14). Words come from the study and `site.labels.work`. Server component.
 *
 * Whole-card link (R2c): with a page, the card gets `linked` and the "Read the case study" link stretches over
 * the whole card through its `::after` overlay (`work.css`), so clicking the replay stage or the text opens the
 * case study. It stays ONE link and ONE tab stop with its visible text as its name (purpose clear from the card's
 * `<h3>` context), nothing interactive is nested, and its focus ring stays on the visible link text.
 * Consumers: `components/home/SelectedWork.tsx` (the 2x2 grid, `.wk-cases`). Styles in `work.css`.
 */
export function CaseCard({ study }: { study: CaseStudy }) {
  return (
    <article className={study.hasPage ? "wk-case linked" : "wk-case"} id={study.slug}>
      <div className="wk-vis">
        <CaseVisual slot={study.visual} />
      </div>
      <div className="wk-txt">
        <span className="kick">{study.kicker}</span>
        <h3>{study.title}</h3>
        <p className="result">{study.outcome}</p>
        {study.hasPage ? (
          <a className="more" href={`/work/${study.slug}/`}>
            {site.labels.work.readCaseStudy}
            <span className="ar" aria-hidden="true">
              →
            </span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
