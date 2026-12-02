/**
 * Every UI string on the site that is not section copy: nav, CTAs, career legend and detail headings,
 * skill hint, contract headings and toggle labels, case-study labels and aria-labels. Raw and untyped
 * on purpose: `lib/site/data.ts` places it under `site.labels`, where `siteSchema` validates it with the
 * rest of the data, so consumers read `site.labels.*` and never import this module directly.
 * Split out of `data.ts` to keep that file under the 400-line cap. Copy rules apply: no em dashes.
 */
export const rawLabels: unknown = {
  nav: { work: "Work", main: "Main" },
  cta: {
    email: "Get in touch",
    resume: "Résumé (PDF)",
    copy: "Copy email address",
    copied: "Copied",
    selectAddress: "Select the address to copy it",
  },
  work: { readCaseStudy: "Read the case study" },
  career: {
    legend: { build: "Building", lead: "Leading", own: "My own products" },
    walkedInto: "Walked into",
    leftBehind: "Left behind",
    now: "now",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  skills: {
    hint: "The small number on each skill is how many roles it shows up in.",
    usedAt: "Used at:",
    clear: "Clear",
    countOne: "role",
    countMany: "roles",
  },
  contract: {
    fileName: "working-with-me.ts",
    viewGroup: "View",
    toggleContract: "As a contract",
    togglePlain: "In plain words",
    needsHeading: "What I need from you",
    givesHeading: "What you get from me",
    promisesHeading: "What I promise",
    interfaceName: "WorkingWithZulqar",
    codeComment: "// checked at the start of every project, like every agent I build",
    codeAria: "Working with me, written as a typed contract",
  },
  caseStudy: {
    tldrHeading: "In 30 seconds",
    role: "Role",
    when: "When",
    team: "Team",
    status: "Status",
    stack: "Stack",
    kickerPrefix: "Case study",
    allWork: "All work",
    nextCaseStudy: "Next case study",
    moreWorkAria: "More work",
    decisionPrefix: "D",
    before: "Before",
    after: "After",
  },
  social: { linkedin: "LinkedIn", github: "GitHub" },
  home: { proofAria: "At a glance", footerLinksAria: "Elsewhere" },
};
