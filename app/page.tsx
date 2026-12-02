import type { Metadata } from "next";
import { CareerProvider } from "@/components/career/CareerProvider";
import { CareerSection } from "@/components/career/CareerSection";
import { ContractSection } from "@/components/contract/ContractSection";
import { Hero } from "@/components/home/Hero";
import { NotesTeaser, type NoteTeaser } from "@/components/home/NotesTeaser";
import { ProofStrip } from "@/components/home/ProofStrip";
import { SelectedWork } from "@/components/home/SelectedWork";
import { StackBand } from "@/components/home/StackBand";
import { Testimonial } from "@/components/home/Testimonial";
import { WhatIDo } from "@/components/home/WhatIDo";
import { currentYearMonth } from "@/lib/career/now";
import { loadCaseStudies } from "@/lib/content/caseStudies";
import { personJsonLd, serializeJsonLd } from "@/lib/seo/jsonld";
import { pageOpenGraph } from "@/lib/seo/metadata";
import { anchors } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";
import { siteUrl } from "@/lib/site/url";

/** Home canonical (`/`) and Open Graph card; the og:image comes from `app/opengraph-image.tsx`. */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: pageOpenGraph({ title: site.meta.title, description: site.meta.description, path: "/" }),
};

/** There is no notes data yet (R6), so the teaser renders nothing. */
const notes: readonly NoteTeaser[] = [];

/**
 * Home page. Header and footer come from `app/layout.tsx`; `<main id="top">` is the header brand link target. Section order: Hero, proof strip, What I do
 * (R1 §1), Selected work, Stack band (R1 §3), career graph (inside `CareerProvider` for role selection),
 * working-with-me + recognition, then the testimonial and notes teaser, both hidden until real data
 * exists. Also emits ProfilePage JSON-LD (`lib/seo/jsonld.ts`). `now` is computed once at build time (R8)
 * and passed down.
 */
export default function HomePage() {
  const now = currentYearMonth();
  return (
    <main id={anchors.top}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd(site, `${siteUrl()}/`)) }} />
      <Hero />
      <ProofStrip />
      <WhatIDo />
      <SelectedWork studies={loadCaseStudies()} />
      <StackBand />
      <CareerProvider defaultRoleId={site.career.defaultRoleId}>
        <CareerSection site={site} now={now} />
      </CareerProvider>
      <ContractSection site={site} />
      <Testimonial testimonial={site.testimonial} />
      <NotesTeaser notes={notes} />
    </main>
  );
}
