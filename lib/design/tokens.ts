/**
 * Petrol design tokens: the single TypeScript source of truth for site colours.
 *
 * Behaviour: `tokens.light` / `tokens.dark` hold hex values for every semantic colour.
 * `app/globals.css` repeats these values as CSS variables (`--bg`, `--accent-ink`, `--inv-muted`, ...);
 * `tests/design/css-tokens.test.ts` fails if the two drift apart.
 * Constraints: hex `#rrggbb` only (the contrast helper parses that format). Theme follows
 * `prefers-color-scheme`; there is no manual toggle. Values follow the approved R2 prototype, except
 * `faint`, which is darkened (light) / lightened (dark) from the prototype's #869799 / #62797b so small
 * mono labels pass WCAG AA (4.5:1) on `bg` and `surface`. The `inv*` group is the always-dark footer
 * band: `invInk` / `invMuted` are the same in both themes (the prototype does not redefine them).
 * Dependents: `lib/design/contrast.ts` consumers, `tests/design/*`.
 */

/**
 * Semantic colour names; camelCase maps to kebab-case CSS variables (`accentInk` → `--accent-ink`).
 * `faint`: quiet mono labels. `stage`: dark replay stage. `inv`, `invInk`, `invMuted`, `invLine`: the dark
 * footer band and its text, hairlines.
 */
export type PaletteKey =
  | "bg"
  | "surface"
  | "ink"
  | "muted"
  | "faint"
  | "line"
  | "accent"
  | "accentInk"
  | "soft"
  | "stage"
  | "inv"
  | "invInk"
  | "invMuted"
  | "invLine";

/** One theme's colours as `#rrggbb` strings. */
export type Palette = Readonly<Record<PaletteKey, string>>;

/** The light and dark Petrol palettes. */
export const tokens: { readonly light: Palette; readonly dark: Palette } = {
  light: {
    bg: "#f7faf9",
    surface: "#eaf1f0",
    ink: "#0d1f22",
    muted: "#4f6467",
    faint: "#626e70",
    line: "#d6e2e1",
    accent: "#0b6a75",
    accentInk: "#ffffff",
    soft: "#d9eeec",
    stage: "#0f2a2e",
    inv: "#0d1f22",
    invInk: "#e8f1f1",
    invMuted: "#9fb2b4",
    invLine: "#24393c",
  },
  dark: {
    bg: "#0a1517",
    surface: "#112123",
    ink: "#e5f0f0",
    muted: "#93a9ab",
    faint: "#708a8c",
    line: "#1f3436",
    accent: "#4fc6d2",
    accentInk: "#0a1517",
    soft: "#123236",
    stage: "#0d2427",
    inv: "#061012",
    invInk: "#e8f1f1",
    invMuted: "#9fb2b4",
    invLine: "#1a2e30",
  },
};
