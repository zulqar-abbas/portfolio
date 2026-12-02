import type { MetadataRoute } from "next";
import { tokens } from "@/lib/design/tokens";
import { site } from "@/lib/site/data";

export const dynamic = "force-static";

/** Web app manifest: names and description from `site`, colours from the light Petrol tokens, the Petrol mark `app/icon.svg` (Next emits it at `/icon.svg`) as the icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.meta.description,
    start_url: "/",
    display: "standalone",
    background_color: tokens.light.bg,
    theme_color: tokens.light.bg,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
