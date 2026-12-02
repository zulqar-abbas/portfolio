import type { WhatIDo } from "@/lib/site/schema";

type Products = WhatIDo["products"];

/**
 * Card heading + big number. The big number is decorative (`aria-hidden`); the `<h3>` carries the same value
 * in visually hidden text, so screen readers and heading navigation hear "5 products built from scratch".
 */
function NumberHead({ value, label, sub }: { value: string; label: string; sub: string }) {
  return (
    <>
      <p className="wd-v" aria-hidden="true">
        {value}
      </p>
      <div className="wd-head">
        <h3 className="wd-l">
          <span className="wd-sr">{value} </span>
          {label}
        </h3>
        <p className="wd-s">{sub}</p>
      </div>
    </>
  );
}

/**
 * Card 1's chips, each with a one-line hint (R1 §1). No JS: every chip is focusable (a link when the study
 * has an `href`, else a `<button type="button">`) and points at its hint with `aria-describedby`; the hint is
 * a real text node right after the chip, never `aria-hidden` or `display:none`. `whatIDo.css` shows hints
 * as visible lines under each chip by default (phones, touch screens, no container-query support) and, on
 * wide containers with a hover-capable pointer, keeps them visually hidden (sr-only clip) until the chip is
 * hovered or focused, then shows the active one in a reserved slot under the chips (`.wd-sizer` sizes it to
 * the tallest hint).
 * IDs are `wd-hint-<n>`: unique because the section renders once per page.
 */
function Chips({ chips }: { chips: Products["chips"] }) {
  return (
    <ul className="wd-chips">
      {chips.map((chip, i) => {
        const hintId = `wd-hint-${i + 1}`;
        return (
          <li key={chip.name} className="wd-chip">
            {chip.href !== undefined ? (
              <a href={chip.href} className="wd-chip-el wd-chip-link" aria-describedby={hintId}>
                {chip.name}
              </a>
            ) : (
              <button type="button" className="wd-chip-el" aria-describedby={hintId}>
                {chip.name}
              </button>
            )}
            <span id={hintId} className="wd-hint">
              {chip.hint}
            </span>
          </li>
        );
      })}
      {/* Layout only: reserves the tallest hint's height on wide hover layouts (see `.wd-sizer`). Text sits in
          data-t, so the copy exists in the DOM once and assistive tech skips this item. */}
      <li className="wd-sizer" aria-hidden="true">
        {chips.map((chip) => (
          <span key={chip.name} className="wd-size" data-t={chip.hint} />
        ))}
      </li>
    </ul>
  );
}

/**
 * The three number cards of "What I do" (R1 §1, mockup round 7 `.nums`): 5 products (chips with hints),
 * 3 legacy codebases (numbered playbook, `<ol>` with bold lead words), ~30 agents (decorative 30-dot grid
 * plus one line). One row on wide containers, stacked on narrow ones (`whatIDo.css`). Words from
 * `site.whatIDo`, passed in by `WhatIDo`. Server component. Consumer: `components/home/WhatIDo.tsx`.
 */
export function WhatIDoNumbers({ data }: { data: WhatIDo }) {
  const { products, legacy, agents } = data;
  return (
    <div className="wd-nums">
      <article className="wd-num">
        <NumberHead value={products.value} label={products.label} sub={products.sub} />
        <div className="wd-proof">
          <Chips chips={products.chips} />
        </div>
      </article>
      <article className="wd-num">
        <NumberHead value={legacy.value} label={legacy.label} sub={legacy.sub} />
        <div className="wd-proof">
          {/* role="list": list-style:none drops list semantics in Safari/VoiceOver. */}
          <ol className="wd-play" role="list">
            {legacy.steps.map((step) => (
              <li key={step.lead}>
                <span>
                  <b>{step.lead}</b> {step.text}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </article>
      <article className="wd-num">
        <NumberHead value={agents.value} label={agents.label} sub={agents.sub} />
        <div className="wd-proof">
          <div className="wd-dots" aria-hidden="true">
            {Array.from({ length: agents.dotCount }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <p className="wd-dotline">{agents.line}</p>
        </div>
      </article>
    </div>
  );
}
