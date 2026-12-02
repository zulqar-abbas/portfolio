"use client";

import { useEffect } from "react";
import { NARROW_QUERY } from "@/lib/site/breakpoints";

/**
 * Keeps `html.narrow` (the class that drives the hero's phone layout in hero.css) in step with {@link NARROW_QUERY}
 * after load, and animates the change (R2d "shifting from right to top"). The class is first set before paint by the
 * inline script in `app/layout.tsx`; this component re-syncs it on mount (cheap, and covers a stale class) and then
 * toggles it whenever the query flips. When the page has a hero, the browser supports View Transitions and
 * `prefers-reduced-motion` is not `reduce` (read at the moment of the change), the toggle runs inside
 * `document.startViewTransition` so the portrait, text and numbers glide (names and timing in hero.css); otherwise it
 * toggles instantly. Renders nothing. Mounted once in `app/layout.tsx` (so client-side navigation never leaves a
 * stale class); e2e `tests/e2e/hero-layout.spec.ts` stubs `startViewTransition` to check both paths.
 */
export function HeroLayoutSwitch(): null {
  useEffect(() => {
    const narrow = window.matchMedia(NARROW_QUERY);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    root.classList.toggle("narrow", narrow.matches);

    const onChange = (e: MediaQueryListEvent) => {
      const apply = () => {
        root.classList.toggle("narrow", e.matches);
      };
      const animate = typeof document.startViewTransition === "function" && !calm.matches && document.querySelector(".hero") !== null;
      if (animate) document.startViewTransition(apply);
      else apply();
    };
    narrow.addEventListener("change", onChange);
    return () => narrow.removeEventListener("change", onChange);
  }, []);
  return null;
}
