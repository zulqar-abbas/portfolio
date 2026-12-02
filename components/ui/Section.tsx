import type { ReactNode } from "react";

/** Props for {@link Section}. `heading` and `intro` are copy supplied by the caller. */
export interface SectionProps {
  /** Optional anchor id, e.g. `work` for the header link `#work`. */
  id?: string;
  /** Rendered as the section's `<h2>`. */
  heading: string;
  /** Optional paragraph beside the heading. */
  intro?: string;
  children?: ReactNode;
}

/**
 * Home-page section (mockup `.sec` / `.sec-head`): `<section>` with a display `<h2>`,
 * optional intro and children below. Server component; holds no copy.
 */
export function Section({ id, heading, intro, children }: SectionProps) {
  return (
    <section id={id} className="mx-auto flex max-w-[1160px] flex-col gap-[34px] px-5 pb-6 pt-[72px] sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[clamp(30px,4.6vw,52px)] font-extrabold leading-none tracking-[-0.03em]">
          {heading}
        </h2>
        {intro !== undefined ? <p className="max-w-[44ch] text-muted">{intro}</p> : null}
      </div>
      {children}
    </section>
  );
}
