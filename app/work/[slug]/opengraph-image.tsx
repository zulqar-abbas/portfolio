import { loadCaseStudies, pageSlugs } from "@/lib/content/caseStudies";
import { OG_SIZE, renderOgCard } from "@/lib/seo/OgCard";
import { site } from "@/lib/site/data";

export const dynamic = "force-static";
export const dynamicParams = false;
export const size = OG_SIZE;
export const contentType = "image/png";

/** One image per case study page, same slugs as the page route. */
export function generateStaticParams() {
  return pageSlugs().map((slug) => ({ slug }));
}

/** Case study link preview image: the study title as the headline, in the same card as the home image. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = loadCaseStudies().find((s) => s.slug === slug && s.hasPage);
  return renderOgCard({ text: study ? study.title : site.name, fontSize: 64 });
}
