import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseVisual } from "@/components/work/CaseVisual";
import { NextStudy } from "@/components/work/NextStudy";
import { TlDr } from "@/components/work/TlDr";
import "@/components/work/caseStudy.css";
import "@/components/work/work.css";
import { loadCaseStudies, pageSlugs } from "@/lib/content/caseStudies";
import { pageOpenGraph } from "@/lib/seo/metadata";
import { site } from "@/lib/site/data";

/** Only slugs from `pageSlugs()` exist; any other `/work/<x>/` is a 404 in the static export. */
export const dynamicParams = false;

/** One route per published study with `hasPage: true`. */
export function generateStaticParams() {
  return pageSlugs().map((slug) => ({ slug }));
}

/** Title is the study title, description is the first TL;DR line (W8 link previews). Canonical is `/work/<slug>/`; og:image comes from `opengraph-image.tsx` beside this file. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = loadCaseStudies().find((s) => s.slug === slug);
  if (!study) return {};
  const title = study.title;
  const description = study.tldr[0] ?? site.meta.description;
  const path = `/work/${slug}/`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: pageOpenGraph({ title, description, path }),
  };
}

/**
 * Case study page (mockup `CASE()`): back link, header (page kicker, h1, lede, Role/When/Team/Status/Stack, rendering only the cells the study has),
 * main visual with optional caption (only when the slot data has one), TL;DR box, the MDX body from `content/work/<slug>.mdx`, then
 * `NextStudy`. Frontmatter comes from `loadCaseStudies()`; the body is a template-literal dynamic import,
 * so the bundler includes every `content/work/*.mdx` (only this slug's is rendered). Server component.
 */
export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const studies = loadCaseStudies();
  const study = studies.find((s) => s.slug === slug && s.hasPage);
  if (!study) notFound();
  const { default: Body } = await import(`@/content/work/${slug}.mdx`);
  const labels = site.labels.caseStudy;
  const visual = site.visuals[study.visual];
  const caption = "caption" in visual ? visual.caption : undefined;
  const meta = [
    [labels.role, study.role],
    [labels.when, study.when],
    [labels.team, study.team],
    [labels.status, study.status],
    [labels.stack, study.stack.join(", ")],
  ].filter((cell): cell is [string, string] => cell[1] !== undefined);
  return (
    <main className="cs">
      <a className="cs-back" href="/#work">
        {labels.allWork}
      </a>
      <header className="cs-head">
        <span className="cs-kick">
          {labels.kickerPrefix} · {study.pageKicker ?? study.kicker}
        </span>
        <h1>{study.title}</h1>
        <p className="cs-lede">{study.lede}</p>
        <dl className="cs-meta">
          {meta.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </header>
      <figure className="cs-fig">
        <div className="cs-fig-vis">
          <CaseVisual slot={study.visual} site={site} />
        </div>
        {caption ? <figcaption>{caption}</figcaption> : null}
      </figure>
      <TlDr items={study.tldr} />
      <div className="cs-body">
        <Body />
      </div>
      <NextStudy studies={studies} currentSlug={slug} />
    </main>
  );
}
