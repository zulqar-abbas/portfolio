import type { ReactNode } from "react";
import { Section } from "@/components/ui/Section";
import { buildCareerViews } from "@/lib/career/views";
import { anchors } from "@/lib/site/anchors";
import type { Site, YearMonth } from "@/lib/site/schema";
import { CareerRow } from "./CareerRow";
import "./career.css";

/** Legend order as in the prototype: filled, outlined, dashed. */
const LEGEND_ORDER = ["lead", "build", "own"] as const;

const pct = (n: number): string => `${n}%`;

/**
 * Home-page career section (R2 prototype `#path`; server component, no client JS): heading and intro from
 * `site.sections.career`, then one `<details>` row per role, newest first, with the default role
 * (`site.career.defaultRoleId`) open, then the year axis (`aria-hidden`, alternate years hidden under 820px),
 * the legend, and `children` (the Stack card, `components/home/StackBand.tsx`, passed by `app/page.tsx`).
 * Rows open with a click, Enter/Space on the focused summary, and without JS. Geometry comes once from
 * `buildCareerViews(site, now)`; `now` is the build-time month from `currentYearMonth()` (R8, R27).
 * `id="path"` is the header "Experience" target. Styles in `./career.css`. Consumer: `app/page.tsx`.
 */
export function CareerSection({ site, now, children }: { site: Site; now: YearMonth; children?: ReactNode }) {
  const { rows, ticks } = buildCareerViews(site, now);
  const { legend, walkedInto, leftBehind } = site.labels.career;
  return (
    <Section id={anchors.path} heading={site.sections.career.heading} intro={site.sections.career.intro} flush>
      <div className="cr-tl">
        {rows.map((row) => (
          <CareerRow key={row.id} row={row} labels={{ walkedInto, leftBehind }} />
        ))}
      </div>
      <div className="cr-axis" aria-hidden="true">
        <div>
          {ticks.map((t) => (
            <span key={t.year} style={{ insetInlineStart: pct(t.left) }}>
              {t.year}
            </span>
          ))}
        </div>
      </div>
      <div className="cr-legend">
        {LEGEND_ORDER.map((kind) => (
          <span key={kind}>
            <i className="cr-key" data-kind={kind} aria-hidden="true" />
            {legend[kind]}
          </span>
        ))}
      </div>
      {children}
    </Section>
  );
}
