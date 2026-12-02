import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site/url";

export const dynamic = "force-static";

/** robots.txt: crawl everything and point at the sitemap on the configured site URL. Replaces the old hand-written file (R25). */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl()}/sitemap.xml` };
}
