import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site/data";
import "./home.css";

/**
 * Site header (R9). Server component rendered by `app/layout.tsx` on every page: the `site.name` mark
 * (the approved W1 header name, links home), a "Work" anchor to `/#work` (hidden below 640px), and the
 * "Get in touch" mailto pill (no copy button here). No About or Notes links. Words from `site`.
 */
export function Header() {
  return (
    <header className="hm-top">
      <div className="hm-in">
        <a className="hm-mark" href="/">
          {site.name}
        </a>
        <nav aria-label={site.labels.nav.main}>
          <a className="hm-navlink" href="/#work">
            {site.labels.nav.work}
          </a>
          <Button href={`mailto:${site.email}`} className="hm-pill">
            {site.labels.cta.email}
          </Button>
        </nav>
      </div>
    </header>
  );
}
