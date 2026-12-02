import { Section } from "@/components/ui/Section";
import { buildCareerViews } from "@/lib/career/views";
import { anchors } from "@/lib/site/anchors";
import type { Site, YearMonth } from "@/lib/site/schema";
import { CareerGraph } from "./CareerGraph";
import { CareerList } from "./CareerList";
import { RoleDetail } from "./RoleDetail";
import "./career.css";

/**
 * Home-page career section (server component, R21; `id="path"`, the header "Experience" target): heading/intro from `site.sections.career`, then
 * the desktop graph AND the phone list (both in the HTML; `career.css` switches them with a container
 * query at 760px), the legend, and the detail card. Computes geometry and date spans once via
 * `buildCareerViews(site, now)` and passes only slim serialisable props to the client children.
 * `now` is the build-time month from `currentYearMonth()` (R8). Must render inside `CareerProvider`.
 * Consumers: `app/page.tsx`.
 */
export function CareerSection({ site, now }: { site: Site; now: YearMonth }) {
  const views = buildCareerViews(site, now);
  const { legend, walkedInto, leftBehind } = site.labels.career;
  return (
    <Section id={anchors.path} heading={site.sections.career.heading} intro={site.sections.career.intro} flush>
      <div className="cg-root">
        <CareerGraph rows={views.graph} ticks={views.ticks} />
        <CareerList rows={views.list} ticks={views.ticks} />
        <div className="cg-legend">
          {(["build", "lead", "own"] as const).map((kind) => (
            <span key={kind}>
              <i className="cg-key" data-kind={kind} aria-hidden="true" />
              {legend[kind]}
            </span>
          ))}
        </div>
        <RoleDetail roles={views.details} labels={{ walkedInto, leftBehind }} />
      </div>
    </Section>
  );
}
