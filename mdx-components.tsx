import type { MDXComponents } from "mdx/types";
import { After, Before, BeforeAfter } from "@/components/work/BeforeAfter";
import { Decisions } from "@/components/work/Decisions";
import { MyPart } from "@/components/work/MyPart";
import { Note } from "@/components/work/Note";
import { Numbers } from "@/components/work/Numbers";

/**
 * Component map for case study MDX (`content/work/*.mdx`, R16). Maps the wrapper components
 * `Decisions`, `BeforeAfter`/`Before`/`After`, `MyPart`, `Note` (small muted explainer line) and `Numbers` (stat strip), and gives plain `h2`, `p`, `ol`, `ul`
 * their case study classes (styled in `components/work/caseStudy.css`). Required by `@next/mdx` at
 * the project root; consumers: `app/work/[slug]/page.tsx` (via the compiled MDX modules).
 * Note: `Decisions` reads its raw `<ol>` children instead of rendering the mapped `ol`.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h2: (props) => <h2 className="cs-h2" {...props} />,
    p: (props) => <p className="cs-p" {...props} />,
    ol: (props) => <ol className="cs-list" {...props} />,
    ul: (props) => <ul className="cs-list" {...props} />,
    Decisions,
    BeforeAfter,
    Before,
    After,
    MyPart,
    Note,
    Numbers,
    ...components,
  };
}
