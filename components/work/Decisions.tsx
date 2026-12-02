import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { site } from "@/lib/site/data";

type WithChildren = { children?: ReactNode };

/** Returns the element children of a node, dropping the whitespace strings MDX puts between blocks. */
function elements(node: ReactNode): ReactElement<WithChildren>[] {
  return Children.toArray(node).filter((c): c is ReactElement<WithChildren> => isValidElement<WithChildren>(c));
}

/**
 * Numbered decisions (mockup `.decisions`). Wrap a Markdown ordered list in `<Decisions>` in MDX; each
 * item should start with a bold sentence. Behaviour: finds the `<ol>`, and for each `<li>` renders the
 * D-number from the list index (prefix from `site.labels.caseStudy.decisionPrefix`), the first element
 * (the bold sentence) as the heading and the remaining content as text. A lead that already is MDX's
 * `<strong>` is rendered as-is (never wrapped in a second `<strong>`); any other leading element is
 * wrapped in one. An item with no element lead renders all its content as text. Renders nothing if no list is found. Server component.
 * Consumers: `mdx-components.tsx`.
 */
export function Decisions({ children }: WithChildren) {
  const list = elements(children)[0];
  const items = list ? elements(list.props.children) : [];
  if (items.length === 0) return null;
  const prefix = site.labels.caseStudy.decisionPrefix;
  return (
    <ol className="cs-decisions">
      {items.map((item, i) => {
        const parts = Children.toArray(item.props.children);
        const first = parts[0];
        const hasLead = isValidElement(first);
        return (
          <li key={i}>
            <b>
              {prefix}
              {i + 1}
            </b>
            <span>
              {hasLead ? first.type === "strong" ? first : <strong>{first}</strong> : null}
              {hasLead ? parts.slice(1) : parts}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
