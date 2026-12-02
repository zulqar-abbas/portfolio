"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import type { Site } from "@/lib/site/schema";

type Contract = Site["contract"];
type ContractLabels = Site["labels"]["contract"];
type View = "plain" | "contract";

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
 * "Working with me" card (mockup `.ct`): file-name bar, a two-button view toggle (`aria-pressed`,
 * group label from data), and either the plain-words three columns or the typed-contract
 * code view (`<pre role="img">` with `labels.codeAria`). The server-rendered state (and no-JS readers)
 * is plain words, so the HTML has real `<li>` items; once hydrated, an effect switches to the code view,
 * which is the approved default (W7). The swap is instant (no transition, so `prefers-reduced-motion` is
 * respected by construction). Client component (contract toggle only). Consumer: `ContractSection`.
 */
export function WorkingContract({ contract, labels }: { contract: Contract; labels: ContractLabels }) {
  const [view, setView] = useState<View>("plain");
  // Approved default is the code view; it is applied after mount so the server HTML stays plain words.
  useEffect(() => setView("contract"), []);
  const toggle: Array<[View, string]> = [
    ["contract", labels.toggleContract],
    ["plain", labels.togglePlain],
  ];
  return (
    <div className="ct">
      <div className="ct-bar">
        <span>{labels.fileName}</span>
        <div className="ct-tog" role="group" aria-label={labels.viewGroup}>
          {toggle.map(([v, text]) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      {view === "plain" ? (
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
      ) : (
        <pre className="ct-code" role="img" aria-label={labels.codeAria}>
          {codeLines(contract, labels).map((line, i) => (
            <Fragment key={i}>
              {i > 0 ? "\n" : null}
              {line}
            </Fragment>
          ))}
        </pre>
      )}
    </div>
  );
}
