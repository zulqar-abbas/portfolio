/**
 * Copy for the case-study replay animations (`components/work/anim/*Replay.tsx`), one exported object
 * per animation, `as const` so components get literal types and keys are checked at compile time.
 *
 * The scene strings are approved sample content, copied word for word from the approved prototypes in
 * `portfolio-research/animations/` (the company, webinar, people and quote are made up). Do not reword
 * them without approval. `ariaLabel` is the accessible description of the whole stage (the stage is
 * `role="img"`; everything inside is decorative to assistive tech). Copy rules apply: no em dashes.
 *
 * Consumers: `EngineReplay` (A1), and later `AdsReplay`, `JebmapReplay`, `StudioReplay` (A2 to A4).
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
