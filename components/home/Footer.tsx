import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { anchors } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";
import "./chrome.css";

/**
 * Site footer (R2 prototype `.foot`), `id="contact"` (the header pill's target). Server component rendered
 * on every page by `SiteChrome`. A dark band in both themes (`--inv` tokens): the "Contact" mono label, the
 * heading and line from `site.sections.footer`, then one row with the solid light "Get in touch" mailto
 * pill, the address as a large mailto link, and the `CopyButton` island (only when the Clipboard API
 * exists; status announced in a polite live region). Bottom bar: the copyright line, then LinkedIn and
 * GitHub (`rel="me noopener"`) and the Résumé link. Words from `site.labels` / `site.sections.footer`.
 * Styles in `chrome.css`. R2c cursor snap targets: the address link (`data-cursor="snap"`), the pill (via `Button`)
 * and the copy button (via `CopyButton`); `data-cursor-inv` gives the cursor the band's light accent.
 */
export function Footer() {
  const { cta, social, footer, home } = site.labels;
  const mailto = `mailto:${site.email}`;
  return (
    <footer className="foot" id={anchors.contact} data-cursor-inv="">
      <div className="wrap">
        <div className="grid12 foot-contact">
          <span className="kick">{footer.kicker}</span>
          <h2>{site.sections.footer.heading}</h2>
          <p>{site.sections.footer.intro}</p>
          <div className="foot-acts">
            <Button href={mailto}>{cta.email}</Button>
            <a className="foot-mail" href={mailto} data-cursor="snap">
              {site.email}
            </a>
            <CopyButton address={site.email} labels={cta} className="foot-copy" />
          </div>
        </div>
      </div>
      <div className="foot-bar">
        <div className="wrap">
          <span>{footer.copyright}</span>
          <nav aria-label={home.footerLinksAria}>
            <a href={site.links.linkedin} rel="me noopener">
              {social.linkedin}
            </a>
            <a href={site.links.github} rel="me noopener">
              {social.github}
            </a>
            <a href={site.resumeHref}>{social.resume}</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
