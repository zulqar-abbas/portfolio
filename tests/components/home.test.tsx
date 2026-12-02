// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import { Header } from "@/components/home/Header";
import { NotesTeaser } from "@/components/home/NotesTeaser";
import { SiteChrome } from "@/components/home/SiteChrome";
import { Testimonial } from "@/components/home/Testimonial";
import { site } from "@/lib/site/data";
import { findJobSearchPhrases } from "../support/quietSearch";

const pageHtml = renderToStaticMarkup(
  <SiteChrome>
    <HomePage />
  </SiteChrome>,
);

describe("home page assembly", () => {
  // Catches: empty placeholder boxes going live (testimonial or notes rendering a shell with no content).
  it("renders no testimonial section and no notes teaser while there is no data for them", () => {
    expect(site.testimonial).toBeUndefined();
    expect(pageHtml).toContain('data-section="work"');
    expect(pageHtml).not.toContain('data-section="testimonial"');
    expect(pageHtml).not.toContain('data-section="notes"');
    expect(pageHtml).not.toContain(site.sections.notes.intro);
    expect(pageHtml).not.toMatch(new RegExp(`>${site.sections.notes.heading}<`));
  });

  // Catches: header or footer dropped from the shared chrome (the layout renders the same wrapper).
  it("wraps the page in the header and footer", () => {
    expect(pageHtml).toContain("<header");
    expect(pageHtml).toContain(`<a class="hdr-brand" href="/#top"><b>${site.name}</b>`);
    expect(pageHtml).toContain("<footer");
    // React escapes apostrophes in static markup.
    expect(pageHtml).toContain(site.sections.footer.heading.replace("'", "&#x27;"));
    expect(pageHtml).toContain(site.sections.footer.intro.replaceAll("'", "&#x27;"));
  });

  // Catches: header links written as bare "#work" fragments (or pointing at a renamed section id), which on
  // case pages and the 404 jump nowhere because those ids exist only on the home page.
  it("header links are site-root /#… URLs whose ids exist on the home page", () => {
    const headerHtml = renderToStaticMarkup(<Header />);
    const hrefs = [...headerHtml.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs).toHaveLength(6);
    for (const href of hrefs) {
      expect(href).toMatch(/^\/#[a-z]+$/);
      expect(pageHtml, `id for ${href}`).toContain(` id="${href.slice(2)}"`);
    }
  });

  // Catches: the hidden-section hooks the absence test relies on silently never rendering (making it vacuous).
  it("does render those hooks once there is real content", () => {
    const quote = renderToStaticMarkup(<Testimonial testimonial={{ quote: "Q", name: "N", role: "R" }} />);
    const notes = renderToStaticMarkup(<NotesTeaser notes={[{ title: "T", tag: "G", href: "/notes/t/" }]} />);
    expect(quote).toContain('data-section="testimonial"');
    expect(notes).toContain('data-section="notes"');
  });

  // Catches: the quiet-search rule broken by copy.
  it("never says he is job hunting", () => {
    expect(findJobSearchPhrases(pageHtml)).toEqual([]);
  });

  // Catches: the home page losing its mailto path (the primary contact route without JS).
  it("has a mailto link and the résumé link in the server-rendered HTML", () => {
    expect(pageHtml).toContain(`href="mailto:${site.email}"`);
    expect(pageHtml).toContain(`href="${site.resumeHref}"`);
  });
});
