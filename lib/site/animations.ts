/**
 * Copy for the case-study replay animations (`components/work/anim/*Replay.tsx`), one exported object
 * per animation, `as const` so components get literal types and keys are checked at compile time.
 *
 * The scene strings are approved sample content, copied word for word from the approved prototypes in
 * `portfolio-research/animations/` (the company, webinar, people and quote are made up). Do not reword
 * them without approval. `ariaLabel` is the accessible description of the whole stage (the stage is
 * `role="img"`; everything inside is decorative to assistive tech). Copy rules apply: no em dashes.
 *
 * Consumers: `EngineReplay` and `AdsReplay`, and later `JebmapReplay`, `StudioReplay` (A3, A4).
 */

/**
 * Engine replay (prototype `engine-v3.html`): a website link goes into WOW Webinar, status lines tick
 * through, and a webinar registration page builds until the "ready" toast shows. `steps` keys are
 * matched to timings in `components/work/anim/engineTimeline.ts`; `ready` is the final-state text.
 */
export const engineReplay = {
  ariaLabel:
    "Product replay with sample content: a website link goes into WOW Webinar, agents read the site, learn the brand and write the copy, and a webinar registration page builds until it is ready.",
  brand: { mark: "WOW", name: "Webinar" },
  urlPlaceholder: "Paste your website",
  url: "yourcompany.com",
  go: "Build my webinar",
  statusHeading: "Agents at work",
  running: "running",
  allDone: "all done",
  steps: {
    read: "Reading your website",
    brand: "Learning your brand",
    audience: "Finding your audience",
    headline: "Writing the headline",
    learn: "Listing what they'll learn",
    form: "Designing the sign-up form",
    proof: "Adding speaker and proof",
    reminders: "Writing reminder emails",
  },
  page: {
    logo: "yourcompany",
    register: "Register",
    badge: "FREE LIVE WEBINAR",
    headline: "Grow without the guesswork",
    sub: "A 45-minute session on planning your next quarter with your own numbers.",
    meta: ["Thu · 7 PM", "45 min", "Online"],
    benefits: ["Read your numbers in ten minutes a week", "Spot the next bottleneck early", "Build a plan your team follows"],
    host: { name: "Your host", role: "Head of Growth, yourcompany" },
    form: { name: "Name", email: "Work email", submit: "Save my seat" },
    quote: { stars: "★★★★★", text: "\"The most useful hour of my month.\"" },
    reminders: "Reminder emails ready",
  },
  ready: "Your webinar page is ready",
} as const;

/** Type of `engineReplay`; `keyof EngineCopy["steps"]` is the set of status-line keys. */
export type EngineCopy = typeof engineReplay;

/**
 * Ads replay (prototype `ads-v3.html`): a typical AI ad (off-brand colours, made-up logo, mangled words)
 * is fixed in three beats (colours, logo, words), then the finished ad spreads into four placement
 * sizes. `wrong` and `right` are the ad's texts before and after the words beat (the letters settle
 * from one to the other); `tag.ok` is the final-state text. `checks` keys are matched to timings in
 * `components/work/anim/adsTimeline.ts`. Both ads are made up. `ariaLabel` needs owner approval (no prototype source).
 */
export const adsReplay = {
  ariaLabel:
    "Product replay with a made-up ad: a typical AI ad with off-brand colours, a fake logo and misspelled words is corrected to match the brand in three steps, then the finished ad appears in four placement sizes.",
  brand: { mark: "WOW", name: "Webinar · Ads" },
  tag: { generic: "Typical AI ad", ok: "On-brand · made with WOW" },
  ad: {
    fakeLogo: "LOGO·IPSM",
    logo: "yourcompany",
    badge: "LIVE WEBINAR",
    wrong: { headline: "Grwo wihtout teh guesswrok", date: "THURSDAY 7PM ONLNE", button: "Sigm up nwo" },
    right: { headline: "Grow without the guesswork", date: "THU · 7 PM · ONLINE", button: "Save my seat" },
  },
  lede: "WOW reads the brand, then checks every ad against it.",
  checks: {
    colours: { title: "Your colours", detail: "Matched to the brand, not a stock gradient" },
    logo: { title: "Your logo", detail: "The real one, placed and legible" },
    words: { title: "Your words", detail: "Spelled right, dated right, on message" },
  },
  sizes: ["4:5", "9:16", "1:1", "1.91:1"],
} as const;

/** Type of `adsReplay`; `keyof AdsCopy["checks"]` is the set of check keys. */
export type AdsCopy = typeof adsReplay;
