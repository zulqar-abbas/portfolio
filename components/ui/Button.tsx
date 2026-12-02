import type { ReactNode } from "react";

/** Visual style: `primary` is filled with the ink colour (mockup `.btn.pri`); `secondary` is outlined. */
export type ButtonVariant = "primary" | "secondary";

/** Props for {@link Button}. All text comes from `children`; the component holds no copy. */
export interface ButtonProps {
  /** When set, renders an `<a href>`; otherwise a `<button type="button">`. */
  href?: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}

const base =
  "inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink px-5 py-[13px] text-[15.5px] font-medium no-underline cursor-pointer transition-opacity";
const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-bg hover:opacity-90",
  secondary: "bg-transparent text-ink hover:opacity-70",
};

/**
 * Pill button (mockup `.btn`). Server component; link when `href` is given, else a button.
 * Dependents: header, hero CTAs, footer.
 */
export function Button({ href, variant = "primary", className = "", children }: ButtonProps) {
  const cls = `${base} ${variants[variant]} ${className}`.trim();
  if (href !== undefined) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={cls}>
      {children}
    </button>
  );
}
