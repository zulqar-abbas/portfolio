import type { ReactNode } from "react";
import { Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", variable: "--font-bricolage" });
const body = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains" });

/**
 * Root layout. Loads the three site fonts via `next/font/google` and exposes them as
 * `--font-bricolage`, `--font-geist`, `--font-jetbrains` on `<html>`; `app/globals.css` maps them to
 * the Tailwind theme names `--font-display`, `--font-sans`, `--font-mono` (distinct names avoid a self-referencing cycle).
 * Header, footer and metadata from `lib/site` arrive in a later task.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
