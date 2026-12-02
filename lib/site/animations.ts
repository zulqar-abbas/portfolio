/**
 * Copy for the case-study replay animations (`components/work/anim/*Replay.tsx`), one exported object
 * per animation, `as const` so components get literal types and keys are checked at compile time.
 *
 * The scene strings are approved sample content, copied word for word from the approved prototypes in
 * `portfolio-research/animations/` (the company, webinar, people and quote are made up). Do not reword
 * them without approval. `ariaLabel` is the accessible description of the whole stage (the stage is
 * `role="img"`; everything inside is decorative to assistive tech). Copy rules apply: no em dashes.
 *
 * Consumers: `EngineReplay`, `AdsReplay`, `JebmapReplay`, `StudioReplay`.
 */

/**
 * Engine replay (prototype `engine-v3.html`): a website link goes into WOW Webinar, status lines tick
 * through, and a webinar registration page builds until the "ready" toast shows. `steps` keys are
 * matched to timings in `components/work/anim/engineTimeline.ts`; `ready` is the final-state text.
 * `ariaLabel` needs owner approval (no prototype source).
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

/**
 * JebMap replay (prototype `jebmap.html`): three made-up bank statements are uploaded and checked, raw
 * bank lines become clean names and categories (a plain-English rule turns an ATM withdrawal into cash),
 * and the app lands on its dashboard with the "ready" toast. Every amount, account and merchant is made
 * up and labelled `sample`. Statuses and timings are matched in `components/work/anim/jebmapTimeline.ts`;
 * `ready` is the final-state text. `ariaLabel` needs owner approval (no prototype source).
 */
export const jebmapReplay = {
  ariaLabel:
    "Product replay with made-up sample data: three bank statements are uploaded to JebMap, each raw bank line becomes a clean name and category, and the app lands on a dashboard where every rupee is explained.",
  brand: "JebMap",
  nav: { upload: "Upload", activity: "Activity", home: "Home" },
  rail: { heading: "Statements", choose: "Choose PDFs", aiHeading: "AI run" },
  files: [
    { mark: "HBL", name: "HBL ••4821", ok: "14 new · balances check out ✓" },
    { mark: "MZN", name: "Meezan ••0937", ok: "9 new · balances check out ✓" },
    { mark: "SP", name: "SadaPay", ok: "6 new · totals check out ✓" },
  ],
  fileStatus: { uploading: "Uploading…", reading: "Reading and checking…" },
  phases: [
    { active: "Reading the bank wording…", done: "Read the bank wording" },
    { active: "Placing each row…", done: "Placed each row" },
    { active: "Saving the answers for you", done: "Saved the answers for you" },
  ],
  activity: {
    heading: "New activity",
    rows: [
      { raw: "POS 4471 SUPERMKT GULBERG LHR", clean: "Supermarket", amount: "−Rs 6,420", chip: "Groceries · household" },
      { raw: "SALARY CREDIT REF 2211", clean: "Salary", amount: "Rs 185,000", chip: "Income" },
      { raw: "IBFT TO OWN A/C ••0937", clean: "Moved to Meezan", amount: "Rs 40,000", chip: "Transfer · not spending" },
      { raw: "ATM WDL 0932 MM ALAM RD", clean: "Cash withdrawal", amount: "−Rs 10,000", chip: "Cash in hand" },
      { raw: "ELEC BILL CONS 77-1290", clean: "Electricity bill", amount: "−Rs 11,300", chip: "Bills · household" },
    ],
    rule: { prefix: "Rule applied:", text: "\"An ATM withdrawal is cash.\"" },
  },
  dashboard: {
    heading: "This salary cycle",
    kpis: [
      { label: "Spent so far", value: "Rs 84,200" },
      { label: "Saved", value: "Rs 40,000" },
      { label: "Owed to you", value: "Rs 6,500" },
    ],
    where: {
      heading: "Where the money went",
      bars: [
        { label: "Groceries", amount: "Rs 22,800" },
        { label: "Bills", amount: "Rs 17,400" },
        { label: "Eating out", amount: "Rs 11,900" },
        { label: "Transport", amount: "Rs 8,300" },
      ],
    },
    left: { heading: "Left until payday", value: "Rs 31,450", note: "12 days to go · on pace" },
    days: "Spending by day",
  },
  sample: "SAMPLE DATA",
  ready: "Every rupee explained",
} as const;

/** Type of `jebmapReplay`. */
export type JebmapCopy = typeof jebmapReplay;

/**
 * Studio replay (prototype `studio.html`): in the same WOW Webinar window, a request typed to Studio
 * becomes a checked, structured change; only the touched parts of the live registration page update
 * (the host line is the person's own edit and is kept); publishing asks first. `toast` ("Published")
 * is the final-state text. The page, request and replies are made-up sample content. `ariaLabel` is
 * new wording (not in the prototype) and needs owner approval.
 */
export const studioReplay = {
  ariaLabel:
    "Product replay with sample content: a request typed to Studio changes the headline and adds a benefit on a live webinar registration page while the host line stays as written, then the page is published after Studio asks first.",
  brand: { mark: "WOW", name: "Webinar · Studio" },
  state: { draft: "DRAFT", live: "LIVE" },
  page: {
    logo: "yourcompany",
    register: "Register",
    badge: "FREE LIVE WEBINAR",
    headline: { before: "Grow without the guesswork", after: "Plan your next quarter in one hour" },
    sub: "A 45-minute session on planning your next quarter with your own numbers.",
    benefits: ["Read your numbers in ten minutes a week", "Spot the next bottleneck early", "Build a plan your team follows"],
    addedBenefit: "Walk away with a one-page plan",
    host: { name: "Your host", role: "Head of Growth, written by you" },
    kept: "YOUR EDIT · KEPT",
    formButton: "Save my seat",
    toast: "Published",
  },
  chat: {
    heading: "Studio",
    placeholder: "Ask Studio to change anything…",
    request: "Make the headline punchier and add a benefit about leaving with a plan.",
    proposal: {
      heading: "PROPOSED CHANGES",
      changes: [
        { label: "Headline", value: "\"Plan your next quarter in one hour\"" },
        { label: "Benefits", value: "Add 1: \"Walk away with a one-page plan\"" },
      ],
      checks: ["✓ Allowed here", "✓ Your edits kept"],
    },
    done: "Done. New headline and a fourth benefit. Your host bio stayed exactly as you wrote it.",
    publish: "Publish it",
    confirm: { text: "Publish your page now? Registrations open right away.", yes: "Publish", no: "Not yet" },
  },
} as const;

/** Type of `studioReplay`. */
export type StudioCopy = typeof studioReplay;
