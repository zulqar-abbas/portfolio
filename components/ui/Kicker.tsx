import type { ReactNode } from "react";

/**
 * Small mono uppercase label (mockup `.kick`). Server component; text via `children`.
 * Dependents: case cards, section headers.
 */
export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[12.5px] font-medium uppercase tracking-[0.08em] text-muted ${className}`.trim()}>
      {children}
    </span>
  );
}
