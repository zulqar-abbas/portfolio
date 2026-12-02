/**
 * The hero's phone/desktop breakpoint as a media query (R2d). Used by the inline pre-paint script in `app/layout.tsx`
 * (sets `html.narrow` before first paint) and by `components/home/HeroLayoutSwitch.tsx` (toggles it on changes); the
 * `@media` no-JS fallback in `components/home/hero.css` repeats the same 820px value, so keep them in step. Lives in a
 * plain module (not the client component) so the server layout can read the string itself, not a client reference.
 */
export const NARROW_QUERY = "(max-width: 820px)";
