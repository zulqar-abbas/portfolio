import type { Metadata } from "next";
import { site } from "@/lib/site/data";

/**
 * Open Graph block for one page.
 * Behaviour: Next replaces (not merges) `openGraph` when a page sets its own, so this repeats type and siteName from
 * `site`. `path` is relative ("/" or "/work/<slug>/") and becomes absolute through `metadataBase` in `app/layout.tsx`.
 * The og:image tags come from the sibling `opengraph-image.tsx` files, not from here.
 * Dependents: `app/page.tsx`, `app/work/[slug]/page.tsx`.
 */
export function pageOpenGraph(input: { title: string; description: string; path: string }): NonNullable<Metadata["openGraph"]> {
  return { type: "website", siteName: site.name, title: input.title, description: input.description, url: input.path };
}
