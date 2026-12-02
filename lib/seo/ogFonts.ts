import fs from "node:fs";
import path from "node:path";

/** One font entry in the shape `ImageResponse` expects. */
export type OgFont = { name: string; data: Buffer; weight: 400 | 700; style: "normal" };

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");

/**
 * Bricolage Grotesque for the link preview images, read from the vendored TTFs in `assets/fonts/` (OFL licence alongside).
 * Constraints: Satori cannot read woff2 and the build must not touch the network, hence local TTF files. Build-time only.
 * Dependents: `lib/seo/OgCard.tsx` callers (`app/opengraph-image.tsx`, `app/work/[slug]/opengraph-image.tsx`).
 */
export function loadOgFonts(): OgFont[] {
  const read = (file: string) => fs.readFileSync(path.join(FONT_DIR, file));
  return [
    { name: "Bricolage", data: read("BricolageGrotesque-Regular.ttf"), weight: 400, style: "normal" },
    { name: "Bricolage", data: read("BricolageGrotesque-Bold.ttf"), weight: 700, style: "normal" },
  ];
}
