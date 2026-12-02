import type { Metadata } from "next";
import { CareerProvider } from "@/components/career/CareerProvider";
import { CareerSection } from "@/components/career/CareerSection";
import { ContractSection } from "@/components/contract/ContractSection";
import { Hero } from "@/components/home/Hero";
import { NotesTeaser, type NoteTeaser } from "@/components/home/NotesTeaser";
import { ProofStrip } from "@/components/home/ProofStrip";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Testimonial } from "@/components/home/Testimonial";
import { WhatIDo } from "@/components/home/WhatIDo";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { currentYearMonth } from "@/lib/career/now";
import { loadCaseStudies } from "@/lib/content/caseStudies";
import { personJsonLd, serializeJsonLd } from "@/lib/seo/jsonld";
import { pageOpenGraph } from "@/lib/seo/metadata";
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
 * Home page (spec §7 order). Header and footer come from `app/layout.tsx`; this renders Hero, proof
 * strip, What I do (R1 §1), selected work, career graph + skills (inside ONE `CareerProvider` so a selected skill dims
 * career rows), working-with-me + recognition, then the testimonial and notes teaser, both hidden
 * until real data exists. Also emits ProfilePage JSON-LD (`lib/seo/jsonld.ts`). `now` is computed once at build time (R8) and passed down.
 */
export default function HomePage() {
  const now = currentYearMonth();
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd(site, `${siteUrl()}/`)) }} />
      <Hero />
      <ProofStrip />
      <WhatIDo />
      <SelectedWork studies={loadCaseStudies()} />
      <CareerProvider defaultRoleId={site.career.defaultRoleId}>
        <CareerSection site={site} now={now} />
        <SkillsSection site={site} />
      </CareerProvider>
      <ContractSection site={site} />
      <Testimonial testimonial={site.testimonial} />
      <NotesTeaser notes={notes} />
    </main>
  );
}
