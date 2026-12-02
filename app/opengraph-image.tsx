import { OG_SIZE, renderOgCard } from "@/lib/seo/OgCard";
import { site } from "@/lib/site/data";

export const dynamic = "force-static";
export const alt = site.meta.title;
export const size = OG_SIZE;
export const contentType = "image/png";

/**
 * Home link preview image (1200x630 PNG, generated once at build time): the site headline with `headline.emphasis`
 * in the accent colour. Next adds og:image, width and height to the home page from this file's exports.
 */
export default function Image() {
  return renderOgCard({ text: site.headline.text, emphasis: site.headline.emphasis, fontSize: 70 });
}
