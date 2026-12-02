/**
 * Petrol design tokens: the single TypeScript source of truth for site colours.
 *
 * Behaviour: `tokens.light` / `tokens.dark` hold hex values for every semantic colour.
 * `app/globals.css` repeats these values as CSS variables (`--bg`, `--accent-ink`, ...);
 * `tests/design/css-tokens.test.ts` fails if the two drift apart.
 * Constraints: hex `#rrggbb` only (the contrast helper parses that format). Theme follows
 * `prefers-color-scheme`; there is no manual toggle.
 * Dependents: `lib/design/contrast.ts` consumers, `tests/design/*`.
 */

/** Semantic colour names. `accentInk` maps to the CSS variable `--accent-ink`. */
export type PaletteKey = "bg" | "surface" | "ink" | "muted" | "line" | "accent" | "accentInk" | "soft";

/** One theme's colours as `#rrggbb` strings. */
export type Palette = Readonly<Record<PaletteKey, string>>;

/** The light and dark Petrol palettes. */
export const tokens: { readonly light: Palette; readonly dark: Palette } = {
  light: {
    bg: "#f7faf9",
    surface: "#eaf1f0",
    ink: "#0d1f22",
    muted: "#4f6467",
    line: "#d6e2e1",
    accent: "#0b6a75",
    accentInk: "#ffffff",
    soft: "#d9eeec",
  },
  dark: {
    bg: "#0a1517",
    surface: "#112123",
    ink: "#e5f0f0",
    muted: "#93a9ab",
    line: "#1f3436",
    accent: "#4fc6d2",
    accentInk: "#0a1517",
    soft: "#123236",
  },
};
