import { Button } from "@/components/ui/Button";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { site } from "@/lib/site/data";
import "./home.css";

/**
 * Splits `text` around the first occurrence of `emphasis` so the emphasised part can be wrapped in
 * `<em>` without `dangerouslySetInnerHTML`. `siteSchema` guarantees `emphasis` is a substring of `text`.
 */
function splitHeadline(text: string, emphasis: string): [string, string, string] {
  const at = text.indexOf(emphasis);
  return [text.slice(0, at), emphasis, text.slice(at + emphasis.length)];
}

/**
 * Home hero (mockup `.hero`): `<h1>` headline with `headline.emphasis` in `<em>`, the intro paragraph,
 * and a side column with the status line (`site.now`, with a dot) and the CTAs (CopyEmail + secondary
 * Résumé link). No "open to roles" line. Server component. Consumer: `app/page.tsx`.
 */
export function Hero() {
  const [before, emphasis, after] = splitHeadline(site.headline.text, site.headline.emphasis);
  return (
    <section className="hm-in hm-hero" data-section="hero">
      <h1>
        {before}
        <em>{emphasis}</em>
        {after}
      </h1>
      <div className="hm-hero-row">
        <p>{site.intro}</p>
        <div className="hm-side">
          <span className="hm-status">
            <i aria-hidden="true" />
            {site.now}
          </span>
          <div className="hm-ctas">
            <CopyEmail />
            <Button href={site.resumeHref} variant="secondary" className="hm-sec">
              {site.labels.cta.resume}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
