import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";
import { SiteChrome } from "@/components/home/SiteChrome";
import { Cursor } from "@/components/ui/Cursor";
import { site } from "@/lib/site/data";
import { siteUrl } from "@/lib/site/url";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", variable: "--font-bricolage", axes: ["opsz"] });
const body = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains" });

/**
 * Site-wide metadata from `site.meta`. `metadataBase` (from `SITE_URL`) makes every relative URL absolute, including og:image.
 * Pages that set their own `openGraph` (home, case studies) replace this block, so they build it with `lib/seo/metadata.ts`;
 * canonical URLs are set per page, not here.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: site.meta.title,
  description: site.meta.description,
  openGraph: { type: "website", siteName: site.name, title: site.meta.title, description: site.meta.description },
  twitter: { card: "summary_large_image" },
};

/**
 * Root layout. Loads the three site fonts via `next/font/google` and exposes them as
 * `--font-bricolage`, `--font-geist`, `--font-jetbrains` on `<html>`; `app/globals.css` maps them to
 * the Tailwind theme names `--font-display`, `--font-sans`, `--font-mono` (distinct names avoid a self-referencing cycle).
 * Bricolage loads with its optical-size axis (`opsz`, as the R2 prototype does) so large headings get the
 * tighter display cut; without it they set wider than the approved prototype.
 * Wraps every page (home, 404, later case studies) in `SiteChrome` (site `Header` and `Footer`), then mounts the
 * sitewide R2c `Cursor` once (renders nothing on touch, coarse pointers, reduced motion, or without JS).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
        <Cursor />
      </body>
    </html>
  );
}
