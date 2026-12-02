import type { MetadataRoute } from "next";
import { pageSlugs } from "@/lib/content/caseStudies";
import { siteUrl } from "@/lib/site/url";

export const dynamic = "force-static";

/** sitemap.xml: the home page plus one entry per case study that has a page (card-only studies have no route). Absolute URLs, trailing slash. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [{ url: `${base}/` }, ...pageSlugs().map((slug) => ({ url: `${base}/work/${slug}/` }))];
}
