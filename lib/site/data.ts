import { rawLabels } from "./labels";
import { siteSchema, type Site } from "./schema";
import { rawStack } from "./stack";
import { rawWhatIDo } from "./whatIDo";

/**
 * Raw site facts and copy. Owner-approved copy (`draft: false`), applied word for word from the approved
 * content files (W1 positioning, R2 numbers row, W5 career, W7 contract, W8 edges); do not reword
 * without approval. UI labels live in `./labels.ts` and are placed under `labels` here; the
 * "What I do" copy (R1 §1) lives in `./whatIDo.ts` and is placed under `whatIDo`.
 * Not exported: consumers import the validated `site` below.
 */
const raw: unknown = {
  name: "Zulqarnain Abbas",
  role: "Senior AI Engineer & Tech Lead",
  shortRole: "Senior AI Engineer",
  email: "hello@zulqarnainabbas.dev",
  resumeHref: "/resume.pdf",
  links: {
    linkedin: "https://www.linkedin.com/in/zulqarabbas",
    github: "https://github.com/zulqar-abbas",
  },
  headline: {
    text: "I make agent systems reliable enough to run a business on.",
    emphasis: "agent systems",
  },
  intro:
    "Senior AI Engineer and Tech Lead with 7+ years in TypeScript and Node. Most recently I led the engineering team behind WOW Webinar, reported to the CTO, and owned the agent pipeline from the plan to the release.",
  introEmphasis: "WOW Webinar",
  now: "Based in Lahore. Works in any timezone.",
  numbers: [
    { value: "5", label: "products built from scratch", sub: "AI-native from day one, built with Claude Code" },
    {
      value: "3",
      label: "legacy codebases made AI-native",
      sub: "Existing client systems I set up and handed back",
    },
    { value: "~30", label: "agents in one production pipeline", sub: "One website link in, a whole webinar funnel out" },
  ],
  roles: [
    {
      id: "own",
      company: "Own products",
      title: "JebMap, bond-checker, magic-reviewer",
      start: "2025-05",
      end: "now",
      kind: "own",
      walkedInto: "Evenings and weekends, building my own AI products.",
      leftBehind:
        "JebMap is live and used daily: statements in, every rupee explained, with four eval suites and a cost log on the AI.",
    },
    {
      id: "wow",
      company: "WOW AI",
      title: "Senior AI Engineer & Tech Lead",
      start: "2026-02",
      end: "2026-12",
      kind: "lead",
      flag: "Reported to the CTO",
      walkedInto: "A founding role on WOW Webinar: turn one website link into a whole webinar funnel.",
      leftBehind:
        "Around 30 agents, the typed engine I designed to keep them honest, the ads engine and Studio. I led the team, reported to the CTO and ran the releases.",
    },
    {
      id: "turing",
      company: "Turing",
      title: "AI Benchmarking Engineer, Pod Lead",
      start: "2025-10",
      end: "2026-04",
      kind: "lead",
      flag: "Top performer",
      walkedInto: "Training and evaluation tasks for frontier-model work.",
      leftBehind:
        "Deterministic Terminal Bench 1.0 and 2.0 tasks with seeded data and validators. Second pod lead, and top performer on both projects.",
    },
    {
      id: "dive",
      company: "DiveScale",
      title: "Technical Lead",
      start: "2025-08",
      end: "2026-01",
      kind: "lead",
      walkedInto: "Several client projects running at the same time.",
      leftBehind:
        "Architecture calls, feasibility reviews before every new engagement, and a hiring and onboarding process.",
    },
    {
      id: "jibe",
      company: "JiBe ERP",
      title: "Senior Software Engineer",
      start: "2025-03",
      end: "2025-07",
      kind: "lead",
      walkedInto: "A legacy .NET enterprise system that needed to move.",
      leftBehind:
        "A Node.js backend and an upgraded Angular frontend at full feature parity, delivered with the migration team I led.",
    },
    {
      id: "autolabs",
      company: "Autolabs (acq. by Kenect)",
      title: "Senior Full-Stack Engineer",
      start: "2023-02",
      end: "2025-04",
      kind: "build",
      leadFrom: "2024-10",
      flag: "Started leading",
      walkedInto: "A customer engagement platform for car dealerships, on AWS.",
      leftBehind:
        "Search across 13M records per index, 30% faster. Amazon Lex intent accuracy from 25% to 90% with an OpenAI assistant. Then a team split across Pakistan and Vietnam that shipped.",
    },
    {
      id: "marcus",
      company: "Marcus Technologies",
      title: "Full-Stack Engineer",
      start: "2022-02",
      end: "2023-02",
      kind: "build",
      walkedInto: "A legacy Angular app for a protein-trading platform.",
      leftBehind: "A modular SPA and a shared UI kit that cut frontend build time by 20%.",
    },
    {
      id: "dubizzle",
      company: "Dubizzle Labs",
      title: "Software Engineer",
      start: "2020-09",
      end: "2022-02",
      kind: "build",
      flag: "Promoted in year one",
      walkedInto: "My first full-time role: APIs behind a mobile app with 100k+ users.",
      leftBehind:
        "Server responses 50% faster and deal cancellations down 25%. Promoted to Software Engineer within a year.",
    },
    {
      id: "free",
      company: "Freelance",
      title: "Web Developer",
      start: "2019-01",
      end: "2020-08",
      kind: "build",
      startPrecision: "year",
      walkedInto: "My own clients, alongside my CS degree at FAST.",
      leftBehind:
        "Websites and web apps for small businesses, and the habit of owning a project from first call to launch.",
    },
  ],
  career: { defaultRoleId: "wow" },
  stack: rawStack,
  contract: {
    needs: [
      "Context on the business problem, not just the ticket",
      "One person who owns the decisions",
      "Honest feedback, early",
    ],
    gives: [
      "A written plan before any code",
      "Decisions numbered and made in the open",
      "Reviews that are hard but fair",
      "Updates in two versions: one for engineers, one for the business",
    ],
    promises: [
      "I own it from the plan to production",
      "If something slips, you hear it from me first",
      "I don't hand over code nobody else can maintain",
      "I don't just promise. I deliver.",
    ],
  },
  recognition: [
    { title: "Promoted in year one", detail: "Dubizzle Labs, 2021" },
    { title: "Top performer", detail: "Both Terminal Bench projects, Turing" },
    { title: "Built the team's AI workflow", detail: "Claude Code skills, hooks and a verifier agent, then taught it" },
    { title: "Built the team", detail: "Hired across DevOps, data, AI and senior engineering, 20+ candidates" },
  ],
  whatIDo: rawWhatIDo,
  sections: {
    whatIDo: {
      heading: "What I do",
      intro:
        "I help founders and teams take AI products from demo to production, and I make teams AI-native along the way.",
    },
    work: {
      heading: "Selected work",
      intro: "Four pieces I owned. Each one starts with what was wrong and ends with what changed.",
    },
    career: {
      heading: "The path so far, drawn to scale",
      intro:
        "Each bar is a role, from freelancing at the bottom to now at the top. Filled bars are where I led. Tap one to see what I walked into and what I left behind.",
    },
    stack: {
      heading: "Stack",
      intro: "Bold is what I use most. Proof for each lives in the case studies above.",
    },
    contract: {
      heading: "Working with me",
      intro: "Every agent I build has a typed contract: what it needs, what it gives back. Here's mine.",
    },
    notes: { heading: "Notes", intro: "Short write-ups from building agent systems." },
    footer: {
      heading: "Have an agent that works in the demo but not in production?",
      intro: "Send me a line about it. I'll reply with times that work.",
    },
  },
  labels: rawLabels,
  visuals: {
    "engine-anim": {},
    "ads-anim": {},
    "jebmap-anim": {},
    "studio-anim": {},
  },
  meta: {
    title: "Zulqarnain Abbas · Senior AI Engineer & Tech Lead",
    description:
      "Senior AI Engineer and Tech Lead. I build multi-agent systems that hold up in production and lead the teams that ship them. Case studies inside.",
  },
  og: { footer: "WOW Webinar · Turing · Autolabs", badge: "7+ yrs", initials: "ZA" },
  notFound: {
    heading: "This page doesn't exist. The work does.",
    home: "Back to the home page",
  },
  draft: false,
};

/**
 * The validated site facts and UI copy: the single source for every visible word on the home page
 * and site chrome. Parsed through `siteSchema` at module load, so a malformed edit fails the build.
 * Treat as immutable. Consumers: `app/` (layout metadata, home page, case study pages, 404, manifest, OG
 * images) and `components/` (header, hero with numbers row, What I do, career rows, contract, case cards and
 * case study labels, footer).
 */
export const site: Site = siteSchema.parse(raw);
