import type { ReactNode } from "react";

/** Visual style: `primary` is filled with the ink colour (prototype `.btn.solid`); `secondary` is outlined (`.btn`). */
export type ButtonVariant = "primary" | "secondary";

/** Props for {@link Button}. All text comes from `children`; the component holds no copy. */
export interface ButtonProps {
  /** When set, renders an `<a href>`; otherwise a `<button type="button">`. */
  href?: string;
  variant?: ButtonVariant;
  /** Extra classes; context CSS (e.g. the header's smaller pill, the footer's light pill) hooks onto these. */
  className?: string;
  children: ReactNode;
}

/**
 * Pill button (R2 prototype `.btn`, 46px, Geist 500 15px, 1.5px ink outline). Server component; a link when
 * `href` is given, else a button. Styles live in `app/globals.css` (`.btn`, `.btn.solid`); context sizes
 * and inverted colours come from the caller's CSS (`.hdr-nav .btn`, `.foot .btn`).
 * Every button carries `data-cursor="magnet"` (no copy): the R2c cursor (`components/ui/Cursor.tsx`) wraps it and
 * pulls it slightly towards the pointer, only where that cursor is live.
 * Dependents: header, footer, hero CTAs, What I do CTA, 404.
 */
export function Button({ href, variant = "primary", className = "", children }: ButtonProps) {
  const cls = `btn${variant === "primary" ? " solid" : ""} ${className}`.trim();
  if (href !== undefined) {
    return (
      <a href={href} className={cls} data-cursor="magnet">
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={cls} data-cursor="magnet">
      {children}
    </button>
  );
}
