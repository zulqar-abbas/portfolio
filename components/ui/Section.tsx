import type { ReactNode } from "react";

/** Props for {@link Section}. `heading` and `intro` are copy supplied by the caller. */
export interface SectionProps {
  /** Optional anchor id; the header nav targets `work`, `services`, `path` and `how`. */
  id?: string;
  /** Rendered as the section's `<h2>`. */
  heading: string;
  /** Optional paragraph on the right of the heading (below it under 820px). */
  intro?: string;
  /**
   * Drop the top section spacing (prototype `padding-block-start:0`), for a section that directly follows
   * another `.sec` whose bottom spacing already separates them.
   */
  flush?: boolean;
  children?: ReactNode;
}

/**
 * Home-page section (R2 prototype `.wrap.sec` + `.grid.shead`): a `<section>` that is also the centred
 * content column, with `--sec` spacing, then the section head (Bricolage 700 h2 on columns 1-6, muted
 * intro on columns 8-12, stacked under 820px), then `children`. Styles in `app/globals.css`
 * (`.wrap`, `.sec`, `.shead`, `.grid12`). Server component; holds no copy.
 * Consumers: `SelectedWork`, `WhatIDo`, `CareerSection`, `NotesTeaser`. (`ContractSection` renders its own `<section>`.)
 */
export function Section({ id, heading, intro, flush = false, children }: SectionProps) {
  return (
    <section id={id} className={flush ? "wrap sec flush" : "wrap sec"}>
      <div className="grid12 shead">
        <h2>{heading}</h2>
        {intro !== undefined ? <p>{intro}</p> : null}
      </div>
      {children}
    </section>
  );
}
