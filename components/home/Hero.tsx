import { Button } from "@/components/ui/Button";
import { PortraitParallax } from "./PortraitParallax";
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
 * Portrait files (`scripts/make-portrait.mjs`, trimmed so the image starts at the top of the hair; aspect 1000/914):
 * a 720px one for phones and the 1000px one for desktop and 3x phones. `sizes` mirrors hero.css.
 */
const PORTRAIT_WEBP_SRCSET = "/images/portrait-720.webp 720w, /images/portrait.webp 1000w";
const PORTRAIT_PNG_SRCSET = "/images/portrait-720.png 720w, /images/portrait.png 1000w";
const PORTRAIT_SIZES = "(max-width: 820px) min(340px, 86vw), 520px";

/**
 * Home hero and numbers row (R2 prototype `.hero` + `.nums`). One 12-column grid holds the `<h1>`
 * (`site.headline`, emphasis in `<em>`), the lede (`site.intro` with `site.introEmphasis` in `<b>`), and one
 * actions row: the solid "Get in touch" pill (jumps to the footer, `#contact`), the outlined Résumé link and
 * the dot line `site.now`. Below it, three numbers between two hairlines (`site.numbers`: big accent value,
 * label, muted sub-line) as a `<ul role="list">` (WebKit drops list semantics under `list-style: none`) named by
 * `labels.home.numbersAria`. Stacks at 820px and below. The text block (`.htext`, cols 1-7) sits beside the
 * black-and-white portrait (`PortraitParallax` figure, cols 8-12, holding a `.box` with the decorative petrol `.panel`
 * (aria-hidden) and the masked `.person` cutout, alt `site.name`). On desktop the figure takes the text block's height
 * and the box is sized from it (hero.css), so the hair lines up with the h1 top and the panel with the buttons;
 * the e2e `tests/e2e/hero-layout.spec.ts` measures that. At 820px and below the portrait moves above the text,
 * centred, min(340px, 86vw) wide (R2d; it is the agreed phone LCP element, see lighthouserc.json); phones get
 * `portrait-720.{webp,png}` via `srcset`/`sizes`. Server component (the figure is a client
 * island); `data-section="hero"` is what the section-order e2e reads. Styles in `hero.css`.
 * Consumer: `app/page.tsx`.
 */
export function Hero() {
  const [hBefore, hEm, hAfter] = splitAround(site.headline.text, site.headline.emphasis);
  const [iBefore, iEm, iAfter] = splitAround(site.intro, site.introEmphasis);
  return (
    <section className="wrap hero" data-section="hero">
      <div className="grid12">
        <div className="htext">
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
        <PortraitParallax>
          <div className="box">
            <div className="panel" data-d="5" aria-hidden="true" />
            <div className="person" data-d="12">
              <picture>
                <source srcSet={PORTRAIT_WEBP_SRCSET} sizes={PORTRAIT_SIZES} type="image/webp" />
                <img
                  src="/images/portrait.png"
                  srcSet={PORTRAIT_PNG_SRCSET}
                  sizes={PORTRAIT_SIZES}
                  alt={site.name}
                  width={1000}
                  height={914}
                  decoding="async"
                />
              </picture>
            </div>
          </div>
        </PortraitParallax>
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
