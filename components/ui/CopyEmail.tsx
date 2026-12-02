import { site } from "@/lib/site/data";
import { Button } from "./Button";
import { CopyButton } from "./CopyButton";
import "./copyEmail.css";

/**
 * "Get in touch" control (R23). Server component: a real `<a href="mailto:…">` pill (the primary path,
 * works without JS), the address as visible selectable text, and the client `CopyButton` island that
 * copies it when the Clipboard API exists. Words from `site.labels.cta`, address from `site.email`.
 * Inverted colours in the footer come from `.hm-foot` CSS. Consumers: `components/home/Hero.tsx`, `components/home/Footer.tsx` (the footer appears on every page, 404 included, via the root layout).
 */
export function CopyEmail() {
  const { cta } = site.labels;
  return (
    <div className="ce">
      <Button href={`mailto:${site.email}`} className="hm-pill">{cta.email}</Button>
      <span className="ce-line">
        <span className="ce-addr">{site.email}</span>
        <CopyButton address={site.email} labels={cta} />
      </span>
    </div>
  );
}
