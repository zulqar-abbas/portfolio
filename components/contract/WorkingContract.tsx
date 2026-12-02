import { Fragment, type ReactNode } from "react";
import type { Site } from "@/lib/site/schema";

type Contract = Site["contract"];
type ContractLabels = Site["labels"]["contract"];

/** Fixed radio group name and ids: there is exactly one contract on the page. */
const NAME = "ct-view";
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
    ...contract[key].map((line, i) => (
      <>
        {"    "}
        <span className="c-s">&quot;{line}&quot;</span>
        {i < contract[key].length - 1 ? "," : ""}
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
 * "Working with me" card (mockup `.ct`), server component, no JavaScript needed. Both views are in the HTML:
 * the typed-contract code view (`<pre role="img">` with `labels.codeAria`) and the plain-words three columns
 * (real `<li>` items). The view switch is a native radio group (`role="radiogroup"`, label from
 * `labels.viewGroup`) of visually hidden but focusable inputs plus pill `<label>`s; `contract.css` shows the
 * view of the checked radio with `:has(:checked)` and `display: none` on the other, so assistive tech sees one
 * view at a time. The contract radio is `checked` by default (W7), so the code view is what the server HTML
 * shows and nothing swaps after hydration (no layout jump). Arrow keys move between radios natively.
 * Consumer: `ContractSection`.
 */
export function WorkingContract({ contract, labels }: { contract: Contract; labels: ContractLabels }) {
  return (
    <div className="ct">
      <div className="ct-bar">
        <span>{labels.fileName}</span>
        <div className="ct-tog" role="radiogroup" aria-label={labels.viewGroup}>
          <input type="radio" name={NAME} id={ID.contract} className="ct-radio" defaultChecked />
          <label htmlFor={ID.contract}>{labels.toggleContract}</label>
          <input type="radio" name={NAME} id={ID.plain} className="ct-radio" />
          <label htmlFor={ID.plain}>{labels.togglePlain}</label>
        </div>
      </div>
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
      <pre className="ct-code" role="img" aria-label={labels.codeAria}>
        {codeLines(contract, labels).map((line, i) => (
          <Fragment key={i}>
            {i > 0 ? "\n" : null}
            {line}
          </Fragment>
        ))}
      </pre>
    </div>
  );
}
