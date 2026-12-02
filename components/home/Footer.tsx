import { Button } from "@/components/ui/Button";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { site } from "@/lib/site/data";
import "./home.css";

/**
 * Site footer (mockup `.foot`, inverted band). Server component rendered by `app/layout.tsx` on every
 * page: heading and intro line from `site.sections.footer`, CopyEmail + Résumé, then LinkedIn and GitHub links
 * (`rel="me noopener"`). No Work-with-me link (that page does not exist). Inversion is in `home.css`
 * under `.hm-foot`.
 */
export function Footer() {
  const { social } = site.labels;
  return (
    <footer className="hm-foot">
      <div className="hm-in">
        <h2>{site.sections.footer.heading}</h2>
        {site.sections.footer.intro ? <p className="hm-foot-line">{site.sections.footer.intro}</p> : null}
        <div className="hm-ctas">
          <CopyEmail />
          <Button href={site.resumeHref} variant="secondary" className="hm-sec">
            {site.labels.cta.resume}
          </Button>
        </div>
        <nav className="hm-links" aria-label={site.labels.home.footerLinksAria}>
          <a href={site.links.linkedin} rel="me noopener">
            {social.linkedin}
          </a>
          <a href={site.links.github} rel="me noopener">
            {social.github}
          </a>
        </nav>
      </div>
    </footer>
  );
}
