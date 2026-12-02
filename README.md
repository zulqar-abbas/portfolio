# Portfolio

Static personal portfolio for Zulqarnain Abbas, built with Next.js 16 (static export), React 19, TypeScript and Tailwind 4. It deploys to Netlify from `out/`.

## Commands

- `npm run dev` starts the dev server.
- `npm run build` exports the site to `out/`.
- `npm test` runs the unit tests (Vitest).
- `npm run test:build` builds, then checks the exported `out/` (link preview tags and images, sitemap, robots, manifest, JSON-LD).
- `npm run e2e` runs the Playwright tests against the built `out/` (run `npm run build` first).

## Content

All copy lives in `lib/site/` (site data) and `content/work/` (case studies as MDX). Components hold no words.

## Environment

- `SITE_URL` (optional, see `.env.example`): public origin used for canonical URLs, `og:url`, the sitemap and robots.txt. Defaults to the Netlify URL in `lib/site/url.ts`. Set it in Netlify once the domain is decided.
