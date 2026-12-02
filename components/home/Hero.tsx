import { Button } from "@/components/ui/Button";
import { anchors } from "@/lib/site/anchors";
import { site } from "@/lib/site/data";
import "./hero.css";

/**
 * Splits `text` around the first occurrence of `emphasis` so the emphasised part can be wrapped in a tag
 * without `dangerouslySetInnerHTML`. `siteSchema` guarantees `emphasis` is a substring of `text`.
 */
function splitAround(text: string, emphasis: string): [string, string, string] {
  const at = text.indexOf(emphasis);
  return [text.slice(0, at), emphasis, text.slice(at + emphasis.length)];
}

/**
 * Home hero and numbers row (R2 prototype `.hero` + `.nums`). One 12-column grid holds the `<h1>`
 * (`site.headline`, emphasis in `<em>`), the lede (`site.intro` with `site.introEmphasis` in `<b>`), and one
 * actions row: the solid "Get in touch" pill (jumps to the footer, `#contact`), the outlined Résumé link and
 * the dot line `site.now`. Below it, three numbers between two hairlines (`site.numbers`: big accent value,
 * label, muted sub-line) as a `<ul role="list">` (WebKit drops list semantics under `list-style: none`) named by
 * `labels.home.numbersAria`. Stacks under 820px. Server
 * component; `data-section="hero"` is what the section-order e2e reads. Styles in `hero.css`.
 * Consumer: `app/page.tsx`.
 */
export function Hero() {
  const [hBefore, hEm, hAfter] = splitAround(site.headline.text, site.headline.emphasis);
  const [iBefore, iEm, iAfter] = splitAround(site.intro, site.introEmphasis);
  return (
    <section className="wrap hero" data-section="hero">
      <div className="grid12">
        <h1>
          {hBefore}
          <em>{hEm}</em>
          {hAfter}
        </h1>
        <p className="lede">
          {iBefore}
          <b>{iEm}</b>
          {iAfter}
        </p>
        <div className="acts">
          <Button href={`#${anchors.contact}`}>{site.labels.cta.email}</Button>
          <Button href={site.resumeHref} variant="secondary">
            {site.labels.cta.resume}
          </Button>
          <span className="where">
            <i aria-hidden="true" />
            {site.now}
          </span>
        </div>
      </div>
      <ul className="grid12 nums" role="list" aria-label={site.labels.home.numbersAria}>
        {site.numbers.map((n) => (
          <li className="num" key={n.label}>
            <b>{n.value}</b>
            <span>
              {n.label}
              <small>{n.sub}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
