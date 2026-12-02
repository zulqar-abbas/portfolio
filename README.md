# Portfolio

Static personal portfolio for Zulqarnain Abbas, built with Next.js 16 (static export), React 19, TypeScript and Tailwind 4. It deploys to Netlify from `out/`.

## Commands

- `npm run dev` starts the dev server.
- `npm run build` exports the site to `out/`. It first runs the draft guard, `scripts/check-drafts.mjs` (see Content).
- `npm test` runs the unit tests (Vitest).
- `npm run test:build` builds, then checks the exported `out/` (link preview tags and images, sitemap, robots, manifest, JSON-LD, case study markup and layout order, and the copy rules on every page).
- `npm run check:links` checks every internal link and asset reference in `out/` (run `npm run build` first).
- `npm run e2e` runs the Playwright tests against the built `out/` (run `npm run build` first).
- `npm run lhci` runs Lighthouse CI (mobile, 3 runs each for `/` and `/work/engine/`) against `out/` and fails below 95 in any category, LCP over 2.5 s or CLS over 0.1 (run `npm run build` first).

## Content

All copy lives in `lib/site/` (site data in `data.ts`, UI labels in `labels.ts`, replay animation copy in `animations.ts`) and `content/work/` (case studies as MDX). Components hold no words. The copy is owner-approved and applied word for word; `site.draft` and every case study's `draft` flag are `false`.

Draft guard: when `CONTEXT=production` (Netlify sets this for production deploys only), `npm run build` fails and lists every hit if `site.draft` is `true` in `lib/site/data.ts`, any `content/work/*.mdx` has `draft: true` in its frontmatter, or the text `[Placeholder` (any case) appears in any `lib/site/*.ts` module or `content/work/*.mdx`. Deploy previews, branch deploys, CI and local builds are not gated. `npm run test:build` also fails if `[placeholder` appears on any exported page. Check locally with `CONTEXT=production npm run build`.

## Environment

- `SITE_URL` (optional, see `.env.example`): public origin used for canonical URLs, `og:url`, `og:image`, the sitemap, robots.txt and the JSON-LD `url`. Defaults to `https://zulqarnainabbas.dev` (`lib/site/url.ts`); set it only to build for another origin.
