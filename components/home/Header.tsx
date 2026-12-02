import { Button } from "@/components/ui/Button";
import { anchors, homeHref, type Anchor } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";
import { HeaderShell } from "./HeaderShell";
import "./chrome.css";

/**
 * Site header (R2 prototype `.hdr`). Server component rendered on every page by `SiteChrome` (root
 * layout), wrapped in the `HeaderShell` client island that only adds the scrolled hairline. Sticky, 68px
 * (60px under 820px), frosted. Left: the brand link to the home top (`site.name` in Bricolage 700 and
 * `site.shortRole` in mono, the latter hidden under 820px). Right: Work, What I do, Experience, Working
 * with me (hidden under 820px), then the outlined "Get in touch" pill to the footer. Every link is a
 * site-root `/#…` URL (`homeHref`) so it works from case pages and the 404 too. Words from
 * `site.labels.nav` / `site.labels.cta`. Styles in `chrome.css`. Nav links are R2c cursor snap targets
 * (`data-cursor="snap"`); the pill is one through `Button`.
 */
export function Header() {
  const { nav, cta } = site.labels;
  const links: ReadonlyArray<readonly [Anchor, string]> = [
    [anchors.work, nav.work],
    [anchors.services, nav.services],
    [anchors.path, nav.path],
    [anchors.how, nav.how],
  ];
  return (
    <HeaderShell>
      <div className="wrap hdr-in">
        <a className="hdr-brand" href={homeHref(anchors.top)}>
          <b>{site.name}</b>
          <span>{site.shortRole}</span>
        </a>
        <nav className="hdr-nav" aria-label={nav.main}>
          {links.map(([anchor, label]) => (
            <a key={anchor} className="hdr-link" href={homeHref(anchor)} data-cursor="snap">
              {label}
            </a>
          ))}
          <Button href={homeHref(anchors.contact)} variant="secondary">
            {cta.email}
          </Button>
        </nav>
      </div>
    </HeaderShell>
  );
}
