import { site } from "@/lib/site/data";
import "./stack.css";

/**
 * Home-page "Stack" band (R1 §3, round 7 `.band`): one soft band with the heading and the "Bold = what I use
 * most" line, then a column per group (six on desktop, three on tablet, two on phone, by container query in
 * `stack.css`). Each group is a small mono `<h3>` over a `<ul>`; items marked `main` in `site.stack` are
 * wrapped in `<strong>` so the emphasis survives without CSS. Every word comes from `site.stack` and
 * `site.sections.stack`. Server component. Consumer: `app/page.tsx` (after Selected work).
 */
export function StackBand() {
  const { heading, intro } = site.sections.stack;
  return (
    <section aria-labelledby="stack-heading" className="mx-auto max-w-[1160px] px-5 pb-6 pt-[72px] sm:px-10">
      <div className="stk-wrap">
        <div className="stk-band">
          <div className="stk-head">
            <h2 id="stack-heading">{heading}</h2>
            <p>{intro}</p>
          </div>
          <div className="stk-cols">
            {site.stack.map((group) => (
              <div key={group.group}>
                <h3>{group.group}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.name}>{item.main ? <strong>{item.name}</strong> : item.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
