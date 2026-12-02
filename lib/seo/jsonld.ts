import type { Site } from "@/lib/site/schema";

/** schema.org `ProfilePage` whose `mainEntity` is the site owner as a `Person`. */
export type PersonJsonLd = {
  "@context": "https://schema.org";
  "@type": "ProfilePage";
  mainEntity: { "@type": "Person"; name: string; jobTitle: string; url: string; email: string; sameAs: string[] };
};

/**
 * Structured data for the home page.
 * Behaviour: builds a ProfilePage/Person object from `site` (name, role, contact email, LinkedIn and GitHub links) and the
 * absolute page `url`.
 * Constraints: includes `site.email` (owner's choice 2026-12-02, reversing the earlier no-email rule); never a phone
 * number. Every string comes from site data, none are written here.
 * Dependents: `app/page.tsx` (serialises it with `serializeJsonLd`), `tests/seo/build-output.test.ts`.
 */
export function personJsonLd(site: Site, url: string): PersonJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: site.name,
      jobTitle: site.role,
      url,
      email: site.email,
      sameAs: [site.links.linkedin, site.links.github],
    },
  };
}

/**
 * Serialises JSON-LD for an inline `<script type="application/ld+json">`.
 * Behaviour: `JSON.stringify` with every `<` escaped as `<`, so a string containing `</script>` cannot close the tag.
 * Dependents: `app/page.tsx`.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
