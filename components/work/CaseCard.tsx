import type { CaseStudy } from "@/lib/content/caseStudies";
import { site } from "@/lib/site/data";
import { CaseVisual } from "./CaseVisual";
import "./work.css";

/**
 * One "Selected work" card (mockup `.case`): visual slot beside kicker, title, summary + problem,
 * outcome line and, only when `study.hasPage`, a link to `/work/<slug>/`. Root has `id={slug}` so the
 * case study page's "Next case study" link can target `/#<slug>` (R14). Even-numbered cards flip the
 * visual to the other side via CSS (`:nth-child(even)`), so render cards as siblings. Words come from
 * the study and `site.labels.work`. Server component. Consumers: `components/home/SelectedWork.tsx`.
 */
export function CaseCard({ study }: { study: CaseStudy }) {
  return (
    <article className="wk-case" id={study.slug}>
      <div className="wk-vis">
        <CaseVisual slot={study.visual} />
      </div>
      <div className="wk-txt">
        <span className="wk-kick">{study.kicker}</span>
        <h3>{study.title}</h3>
        <p>
          {study.summary} {study.problem}
        </p>
        <p className="wk-result">{study.outcome}</p>
        {study.hasPage ? (
          <a className="wk-more" href={`/work/${study.slug}/`}>
            {site.labels.work.readCaseStudy}
          </a>
        ) : null}
      </div>
    </article>
  );
}
