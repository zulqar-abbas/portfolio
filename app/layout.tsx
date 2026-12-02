import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";
import { SiteChrome } from "@/components/home/SiteChrome";
import { HeroLayoutSwitch } from "@/components/home/HeroLayoutSwitch";
import { Cursor } from "@/components/ui/Cursor";
import { NARROW_QUERY } from "@/lib/site/breakpoints";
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
 * Runs in `<head>` before first paint: marks the document as scripted (`html.js`) so CSS can tell JS visitors from
 * no-JS ones (the hero portrait's rise-in only applies with JS), and sets `html.narrow` from {@link NARROW_QUERY}, the
 * class that drives the hero's phone layout so `HeroLayoutSwitch` can animate later changes. Built only from
 * constants, no user data (ruling R54).
 */
const PRE_PAINT_SCRIPT = `document.documentElement.classList.add('js');document.documentElement.classList.toggle('narrow',matchMedia(${JSON.stringify(NARROW_QUERY)}).matches);`;

/**
 * Root layout. Loads the three site fonts via `next/font/google` and exposes them as
 * `--font-bricolage`, `--font-geist`, `--font-jetbrains` on `<html>`; `app/globals.css` maps them to
 * the Tailwind theme names `--font-display`, `--font-sans`, `--font-mono` (distinct names avoid a self-referencing cycle).
 * Bricolage loads with its optical-size axis (`opsz`, as the R2 prototype does) so large headings get the
 * tighter display cut; without it they set wider than the approved prototype.
 * Wraps every page (home, 404, later case studies) in `SiteChrome` (site `Header` and `Footer`), then mounts the
 * sitewide R2c `Cursor` once (renders nothing on touch, coarse pointers, reduced motion, or without JS) and the R2d
 * `HeroLayoutSwitch` (keeps `html.narrow` in step with the breakpoint and animates the hero across it).
 * `<head>` carries {@link PRE_PAINT_SCRIPT}; it changes `<html>`'s class before React hydrates, by design, so `<html>`
 * has `suppressHydrationWarning` (it covers that element's own attributes only, not its children).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Constant pre-paint class script (R54): no user input reaches this string. */}
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      </head>
      <body>
        <SiteChrome>{children}</SiteChrome>
        <Cursor />
        <HeroLayoutSwitch />
      </body>
    </html>
  );
}
