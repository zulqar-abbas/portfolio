import { ImageResponse } from "next/og";
import { tokens } from "@/lib/design/tokens";
import { site } from "@/lib/site/data";
import { loadOgFonts } from "./ogFonts";

/** Pixel size of every link preview image (the Open Graph large-card ratio). */
export const OG_SIZE = { width: 1200, height: 630 } as const;

const c = tokens.light;
const FONT = "Bricolage";

/** Headline as plain text plus an optional phrase inside it that is drawn in the accent colour. */
export type OgHeadline = { text: string; emphasis?: string; fontSize: number };

/** Splits `text` around the first occurrence of `emphasis`; no match returns the whole text as one plain part. */
function splitHeadline(text: string, emphasis?: string): { plain: string; em: string }[] {
  const i = emphasis ? text.indexOf(emphasis) : -1;
  if (!emphasis || i < 0) return [{ plain: text, em: "" }];
  return [{ plain: text.slice(0, i), em: emphasis }, { plain: text.slice(i + emphasis.length), em: "" }];
}

/**
 * Renders the 1200x630 link preview (mockup `ogCard`): initials badge and name top left, large headline, a footer row
 * with the role and `site.og.footer`, and the `site.og.badge` band on the right. Petrol light tokens, Bricolage Grotesque.
 * Constraints: Satori layout (every multi-child box is flex; no `writing-mode`, so the band text is rotated).
 * Dependents: `app/opengraph-image.tsx`, `app/work/[slug]/opengraph-image.tsx`. All strings come from `site` or the caller.
 */
export function renderOgCard(headline: OgHeadline): ImageResponse {
  const parts = splitHeadline(headline.text, headline.emphasis);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: c.bg, fontFamily: FONT, border: `1px solid ${c.line}` }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "76px 78px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 17, fontSize: 31, fontWeight: 700, color: c.muted }}>
            <div style={{ width: 50, height: 50, borderRadius: 12, background: c.ink, color: c.bg, fontSize: 23, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {site.og.initials}
            </div>
            <span>{site.name}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", width: 780, fontSize: headline.fontSize, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2.5, color: c.ink }}>
            {parts.map((p, i) => (
              <span key={i} style={{ display: "flex", flexWrap: "wrap" }}>
                {p.plain.split(" ").filter(Boolean).map((w, j) => (
                  <span key={`p${j}`} style={{ marginRight: headline.fontSize * 0.24 }}>{w}</span>
                ))}
                {p.em.split(" ").filter(Boolean).map((w, j) => (
                  <span key={`e${j}`} style={{ color: c.accent, marginRight: headline.fontSize * 0.24 }}>{w}</span>
                ))}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 36, fontSize: 25, color: c.muted }}>
            <span>{site.role}</span>
            <span>{site.og.footer}</span>
          </div>
        </div>
        <div style={{ width: 264, background: c.soft, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 72 }}>
          <div style={{ display: "flex", width: 60, height: 190, alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", fontSize: 48, fontWeight: 700, color: c.accent, letterSpacing: -1, transform: "rotate(-90deg)", whiteSpace: "nowrap" }}>
              {site.og.badge}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: loadOgFonts() },
  );
}
