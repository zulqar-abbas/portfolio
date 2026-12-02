"use client";

import { useEffect } from "react";
import { NARROW_QUERY } from "@/lib/site/breakpoints";

/**
 * View transition type for the hero layout switch. hero.css scopes every hero view-transition rule (the element names,
 * the group timing, the root animation switch-off) to `:active-view-transition-type(hero-layout)`, so other view
 * transitions added later keep the browser defaults.
 */
export const HERO_LAYOUT_TRANSITION = "hero-layout";

/** True when the browser can start a typed view transition (`startViewTransition({ update, types })`, Chromium 125+). */
function supportsTypedViewTransitions(): boolean {
  return typeof document.startViewTransition === "function" && typeof ViewTransition !== "undefined" && "types" in ViewTransition.prototype;
}

/**
 * Keeps `html.narrow` (the class that drives the hero's phone layout in hero.css) in step with {@link NARROW_QUERY}
 * after load, and animates the change (R2d "shifting from right to top"). The class is first set before paint by the
 * inline script in `app/layout.tsx`; this component re-syncs it on mount (cheap, and covers a stale class) and then
 * toggles it whenever the query flips. When the page has a hero, the browser supports typed View Transitions and
 * `prefers-reduced-motion` is not `reduce` (read at the moment of the change), the toggle runs inside
 * `document.startViewTransition({ update, types: [HERO_LAYOUT_TRANSITION] })` so the portrait, text and numbers glide
 * (names and timing in hero.css, scoped to that type); otherwise it toggles instantly. A browser with View Transitions
 * but no types also toggles instantly: the scoped CSS would not match there, so an untyped transition would only add
 * the default root cross-fade. Renders nothing. Mounted once in `app/layout.tsx` (so client-side navigation never leaves a
 * stale class); e2e `tests/e2e/hero-layout.spec.ts` stubs `startViewTransition` to check both paths and waits for
 * `html[data-hero-switch="ready"]` (set once the listener is attached) before resizing.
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
      const animate = supportsTypedViewTransitions() && !calm.matches && document.querySelector(".hero") !== null;
      if (animate) document.startViewTransition({ update: apply, types: [HERO_LAYOUT_TRANSITION] });
      else apply();
    };
    narrow.addEventListener("change", onChange);
    // Marks that the listener is live. A breakpoint change before this (before hydration) is applied by the re-sync
    // above without animating; e2e waits for this attribute so it never races hydration on a slow runner.
    root.dataset.heroSwitch = "ready";
    return () => {
      narrow.removeEventListener("change", onChange);
      delete root.dataset.heroSwitch;
    };
  }, []);
  return null;
}
