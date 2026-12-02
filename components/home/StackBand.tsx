import { site } from "@/lib/site/data";
import "./stack.css";

/**
 * Home-page Stack card (R2 prototype `.stack`, lines 140-150): the only card on the page, rendered inside the
 * career section (`CareerSection` children, after the legend). A `.grid12` panel: an `<h3>` heading with the
 * "Bold is what I use most" line, then one column per group (2 of 12 columns, 4 under 1000px, 6 under 560px).
 * Each group name is an `<h4>` styled as the prototype's plain caption, over a `<ul>`; items marked `main` in
 * `site.stack` are wrapped in `<strong>` so the emphasis survives without CSS. Every word comes from
 * `site.stack` and `site.sections.stack`. Server component. Consumer: `app/page.tsx`.
 */
export function StackBand() {
  const { heading, intro } = site.sections.stack;
  return (
    <div className="grid12 stk">
      <div className="stk-sh">
        <h3>{heading}</h3>
        <p>{intro}</p>
      </div>
      {site.stack.map((group) => (
        <div key={group.group} className="stk-col">
          <h4>{group.group}</h4>
          <ul>
            {group.items.map((item) => (
              <li key={item.name} className={item.main ? "m" : undefined}>
                {item.main ? <strong>{item.name}</strong> : item.name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
