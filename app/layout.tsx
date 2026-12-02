import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";
import { SiteChrome } from "@/components/home/SiteChrome";
import { site } from "@/lib/site/data";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", variable: "--font-bricolage" });
const body = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains" });

/** Page title and description from `site.meta` (Task 10 adds OG, canonical and JSON-LD). */
export const metadata: Metadata = { title: site.meta.title, description: site.meta.description };

/**
 * Root layout. Loads the three site fonts via `next/font/google` and exposes them as
 * `--font-bricolage`, `--font-geist`, `--font-jetbrains` on `<html>`; `app/globals.css` maps them to
 * the Tailwind theme names `--font-display`, `--font-sans`, `--font-mono` (distinct names avoid a self-referencing cycle).
 * Wraps every page (home, 404, later case studies) in `SiteChrome` (site `Header` and `Footer`).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
