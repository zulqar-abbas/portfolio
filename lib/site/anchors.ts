/**
 * Fragment ids shared by the site chrome and the home sections, so a header link and its target can never
 * drift apart (`npm run check:links` also fails on a missing id). Not copy: these are URL fragments.
 * `top` is the home `<main>`, `contact` the footer (present on every page); the rest are home sections.
 * Consumers: `components/home/Header.tsx`, `components/home/Footer.tsx`, `app/page.tsx`, and the section
 * components that pass `id` to `components/ui/Section.tsx`.
 */
export const anchors = {
  top: "top",
  work: "work",
  services: "services",
  path: "path",
  how: "how",
  contact: "contact",
} as const;

/** One of the shared fragment ids. */
export type Anchor = (typeof anchors)[keyof typeof anchors];

/**
 * Site-root link to a home anchor, e.g. `homeHref("work")` → `"/#work"`. The header and footer render on
 * every page from the root layout, so their links always carry the `/` path: on the home page the browser
 * treats it as a same-page jump, and on case pages and the 404 it goes home first. Pure.
 */
export function homeHref(anchor: Anchor): `/#${Anchor}` {
  return `/#${anchor}`;
}
