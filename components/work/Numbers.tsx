import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

type WithChildren = { children?: ReactNode };

/** Returns the element children of a node, dropping the whitespace strings MDX puts between blocks. */
function elements(node: ReactNode): ReactElement<WithChildren>[] {
  return Children.toArray(node).filter((c): c is ReactElement<WithChildren> => isValidElement<WithChildren>(c));
}

/**
 * "The numbers" strip. Wrap a Markdown bullet list in `<Numbers>` in MDX; each item is `**value** label`.
 * Behaviour: finds the `<ul>`; per `<li>` renders the leading `<strong>` as the big value (as-is, never
 * wrapped in a second `<strong>`; any other leading element is wrapped in one) and the rest of the item as
 * its label. An item with no leading element renders all its content as the label. Renders
 * nothing if no list is found. Holds no copy. Wraps to fewer columns on narrow screens (`caseStudy.css`).
 * Server component. Consumers: `mdx-components.tsx` (mapped as `<Numbers>`).
 */
export function Numbers({ children }: WithChildren) {
  const list = elements(children)[0];
  const items = list ? elements(list.props.children) : [];
  if (items.length === 0) return null;
  return (
    <ul className="cs-numbers">
      {items.map((item, i) => {
        const parts = Children.toArray(item.props.children);
        const first = parts[0];
        const hasValue = isValidElement(first);
        return (
          <li key={i}>
            {hasValue ? first.type === "strong" ? first : <strong>{first}</strong> : null}
            <span>{hasValue ? parts.slice(1) : parts}</span>
          </li>
        );
      })}
    </ul>
  );
}
