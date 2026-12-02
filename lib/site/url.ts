/** Production origin (the owner's domain, decided 2026-12-02); `SITE_URL` overrides it. */
const DEFAULT_SITE_URL = "https://zulqarnainabbas.dev";

/**
 * Absolute origin of the deployed site, without a trailing slash.
 * Behaviour: returns `process.env.SITE_URL` (trailing slashes stripped) when set and non-empty, else `https://zulqarnainabbas.dev`.
 * Constraints: read at build time only (static export); `SITE_URL` is public, never put a secret in it.
 * Dependents: `app/layout.tsx` (`metadataBase`), `app/sitemap.ts`, `app/robots.ts`, `lib/seo/*`.
 */
export function siteUrl(): string {
  const fromEnv = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  return fromEnv ? fromEnv : DEFAULT_SITE_URL;
}
