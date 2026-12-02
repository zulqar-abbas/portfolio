import { Fragment, type ReactNode } from "react";
import type { Site } from "@/lib/site/schema";

type Contract = Site["contract"];
type ContractLabels = Site["labels"]["contract"];

/**
 * Fixed radio group name and ids: there is exactly one contract on the page. COUPLING: `contract.css`
 * selects `#ct-view-plain` by this id (`:has(#ct-view-plain:checked)`); change both together.
 */
const NAME = "ct-view";
const VIEW_LABEL_ID = "ct-view-label";
const ID = { contract: "ct-view-contract", plain: "ct-view-plain" } as const;

/** Contract keys in display order. They double as the field names in the code view. */
const KEYS = ["needs", "gives", "promises"] as const satisfies readonly (keyof Contract)[];
const HEADING: Record<(typeof KEYS)[number], keyof ContractLabels> = {
  needs: "needsHeading",
  gives: "givesHeading",
  promises: "promisesHeading",
};

/** Code-view lines, built from data; syntax tokens are TypeScript punctuation, not copy. */
function codeLines(contract: Contract, labels: ContractLabels): ReactNode[] {
  const fields = KEYS.flatMap((key): ReactNode[] => [
    <>
      {"  "}
      <span className="c-p">{key}</span>: [
    </>,
    ...contract[key].map((line) => (
      <>
        {"    "}
        <span className="c-s">&quot;{line}&quot;</span>
        {","}
      </>
    )),
    <>{"  ];"}</>,
  ]);
  return [
    <>
      <span className="c-k">interface</span> <span className="c-t">{labels.interfaceName}</span> {"{"}
    </>,
    ...fields,
    <>{"}"}</>,
    <span className="c-c">{labels.codeComment}</span>,
  ];
}

/**
 * "Working with me" layout (prototype `.wwm`), server component, no JavaScript needed. A 12-column grid: the
 * sticky intro (heading, intro line, view toggle) on columns 1-4 and the contract panel on columns 6-12
 * (stacked under 1000px). Both views are in the HTML: the typed-contract code view
 * (`<pre aria-hidden="true" tabIndex={-1}>`, decorative to assistive tech and out of the tab order) and the
 * plain-words three columns (real headings and `<li>` items). The view switch is a native radio group
 * (`role="radiogroup"`, named by the visible `labels.viewGroup` text via `aria-labelledby`) of visually hidden
 * but focusable inputs plus pill `<label>`s. The contract radio is `checked` by default (R40), so the code view
 * is what the server HTML shows and nothing swaps after hydration (no layout jump). Arrow keys move between
 * radios natively. The toggle pill is an R2c cursor snap target (`data-cursor="snap"`, the ring wraps the whole group).
 *
 * Ruling R35: sighted users see one view at a time; screen readers always get the plain-words lists. While
 * the code view shows, `contract.css` keeps `.ct-cols` visually hidden (sr-only, still in the accessibility tree);
 * with "In plain words" checked the lists show and the `<pre>` is `display: none`. The `:has()` rules sit on
 * the `.ct` grid, the common ancestor of the toggle and both views.
 * Consumer: `ContractSection` (passes the section heading and intro, which are copy from `site.sections`).
 */
export function WorkingContract({
  contract,
  labels,
  heading,
  intro,
}: {
  contract: Contract;
  labels: ContractLabels;
  heading: string;
  intro?: string;
}) {
  return (
    <div className="ct grid12">
      <div className="ct-intro">
        <h2>{heading}</h2>
        {intro !== undefined ? <p>{intro}</p> : null}
        <div className="ct-view">
          <span id={VIEW_LABEL_ID} className="kick">
            {labels.viewGroup}
          </span>
          <div className="ct-tog" role="radiogroup" aria-labelledby={VIEW_LABEL_ID} data-cursor="snap">
            <input type="radio" name={NAME} id={ID.contract} className="ct-radio" defaultChecked />
            <label htmlFor={ID.contract}>{labels.toggleContract}</label>
            <input type="radio" name={NAME} id={ID.plain} className="ct-radio" />
            <label htmlFor={ID.plain}>{labels.togglePlain}</label>
          </div>
        </div>
      </div>
      <div className="ct-panel">
        <div className="ct-cols">
          {KEYS.map((key) => (
            <div key={key}>
              <h3 className="ct-cap">{labels[HEADING[key]]}</h3>
              <ul>
                {contract[key].map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* tabIndex -1: Chrome can make a scrollable region keyboard-focusable; an aria-hidden region must not take focus. */}
        <pre className="ct-code" aria-hidden="true" tabIndex={-1}>
          {codeLines(contract, labels).map((line, i) => (
            <Fragment key={i}>
              {i > 0 ? "\n" : null}
              {line}
            </Fragment>
          ))}
        </pre>
      </div>
    </div>
  );
}
