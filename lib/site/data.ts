import { rawLabels } from "./labels";
import { siteSchema, type Site } from "./schema";
import { rawWhatIDo } from "./whatIDo";

/**
 * Raw site facts and copy. Owner-approved copy (`draft: false`), applied word for word from the approved
 * content files (W1 positioning, W2 proof strip, W5 career, W6 skills, W7 contract, W8 edges); do not reword
 * without approval. UI labels live in `./labels.ts` and are placed under `labels` here; the
 * "What I do" copy (R1 §1) lives in `./whatIDo.ts` and is placed under `whatIDo`.
 * Not exported: consumers import the validated `site` below.
 */
const raw: unknown = {
  name: "Zulqarnain Abbas",
  role: "Senior AI Engineer & Tech Lead",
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
    "Senior AI Engineer and Tech Lead with 7+ years in TypeScript and Node. I lead the engineering team behind WOW Webinar, report to the CTO, and own the agent pipeline from the plan to the release.",
  now: "Based in Lahore. Works in any timezone.",
  proof: [
    {
      title: "Agents in production",
      detail: "Around 30 agents at WOW AI turn one website link into a whole webinar funnel.",
    },
    { title: "Teams across borders", detail: "Led delivery for a team split between Pakistan and Vietnam." },
    { title: "Brand-true AI ads", detail: "Colour error in generated ads cut from ΔE 24 to 5." },
    { title: "AI-native team", detail: "Built the team's Claude Code setup and taught it in a workshop." },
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
      end: "now",
      kind: "lead",
      flag: "Reports to the CTO",
      walkedInto: "A founding role on WOW Webinar: turn one website link into a whole webinar funnel.",
      leftBehind:
        "Around 30 agents, the typed engine I designed to keep them honest, the ads engine and Studio. I lead the team, report to the CTO and run the releases.",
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
      companyShort: "Autolabs",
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
      walkedInto: "My own clients, alongside my CS degree at FAST.",
      leftBehind:
        "Websites and web apps for small businesses, and the habit of owning a project from first call to launch.",
    },
  ],
  career: { defaultRoleId: "wow" },
  skillGroups: [
    {
      name: "Agents & LLMs",
      skills: [
        {
          name: "Multi-agent pipelines",
          roles: ["wow"],
          receipt: "Around 30 agents at WOW: one link in, a whole funnel out.",
        },
        {
          name: "Typed agent contracts",
          roles: ["wow"],
          receipt: "Every handoff typed and checked at startup, in an engine I designed.",
        },
        {
          name: "Claude Agent SDK · MCP",
          roles: ["wow"],
          receipt: "Both are part of the WOW stack.",
        },
        {
          name: "OpenAI · Anthropic APIs",
          roles: ["autolabs", "wow", "own"],
          receipt: "From the Lex assistant at Autolabs to the ads engine at WOW.",
        },
        {
          name: "Arabic multilingual generation",
          roles: ["wow"],
          receipt: "Shipped Arabic generation for WOW's pages and messages.",
        },
        {
          name: "Claude Code · AI-native engineering",
          roles: ["wow", "own"],
          receipt: "My own skills, hooks and verifier agent; taught to the team in a workshop.",
        },
      ],
    },
    {
      name: "Evals",
      skills: [
        {
          name: "Benchmarks",
          roles: ["turing"],
          receipt: "Terminal Bench 1.0 and 2.0 tasks for frontier models.",
        },
        {
          name: "Model bake-offs",
          roles: ["wow"],
          receipt: "Replaced retiring OpenAI models by a scored comparison, not a guess.",
        },
        {
          name: "Eval suites",
          roles: ["own", "autolabs"],
          receipt: "Four eval suites in JebMap; the evaluation workflow behind the Lex rollout.",
        },
        {
          name: "Run tracing · AI cost logging",
          roles: ["wow", "own"],
          receipt: "Every run traced at WOW; every AI call logged with its cost in JebMap.",
        },
      ],
    },
    {
      name: "Backend",
      skills: [
        {
          name: "TypeScript · Node.js",
          roles: ["dubizzle", "marcus", "autolabs", "jibe", "wow", "own"],
          receipt: "My main language since my first job.",
        },
        {
          name: "BullMQ · Redis",
          roles: ["wow", "dubizzle"],
          receipt: "Concurrency, retries and parallel agent runs; caching that halved response times.",
        },
        {
          name: "NestJS · Express",
          roles: ["wow", "dubizzle", "marcus", "autolabs"],
          receipt: "APIs from a 100k-user mobile app to the WOW platform.",
        },
        {
          name: ".NET → Node migration",
          roles: ["jibe"],
          receipt: "Led the move of a legacy ERP backend.",
        },
      ],
    },
    {
      name: "Data & search",
      skills: [
        {
          name: "PostgreSQL · Supabase",
          roles: ["autolabs", "wow", "own"],
          receipt: "Row-level security on every table in JebMap.",
        },
        {
          name: "OpenSearch",
          roles: ["autolabs"],
          receipt: "13M records per index, 30% faster queries.",
        },
        {
          name: "MySQL · MongoDB",
          roles: ["dubizzle", "marcus"],
          receipt: "Query tuning behind the 50% faster responses.",
        },
      ],
    },
    {
      name: "Cloud & frontend",
      skills: [
        {
          name: "AWS",
          roles: ["autolabs", "marcus"],
          receipt: "Lambda, ECS, SQS, AppSync, OpenSearch.",
        },
        {
          name: "GCP · GKE",
          roles: ["wow"],
          receipt: "Staging deploys with GitHub Actions.",
        },
        {
          name: "React · Next.js",
          roles: ["marcus", "autolabs", "wow", "own"],
          receipt: "A shared UI kit at Marcus; JebMap on Next.js.",
        },
        {
          name: "Angular",
          roles: ["dubizzle", "marcus", "jibe"],
          receipt: "From a legacy SPA refactor to a version migration.",
        },
      ],
    },
  ],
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
    { title: "Top performer", detail: "both Terminal Bench projects, Turing" },
    { title: "Built the team's AI workflow", detail: "Claude Code skills, hooks and a verifier agent, then taught it" },
    { title: "Built the team", detail: "hired across DevOps, data, AI and senior engineering, 20+ candidates" },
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
    skills: {
      heading: "Skills, with receipts",
      intro:
        "No ratings out of ten. Tap a skill to see where I used it: the graph above lights up the roles, and you get the proof in one line.",
    },
    contract: {
      heading: "Working with me",
      intro: "Every agent I build has a typed contract: what it needs, what it gives back. Here's mine.",
    },
    notes: { heading: "Notes", intro: "Short write-ups from building agent systems." },
    footer: {
      heading: "Building something with agents? Let's talk.",
      intro: "Send me a line about what you're working on and I'll reply with times that work.",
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
 * images) and `components/` (header, hero, proof strip, What I do, career graph, skills, contract, case cards and
 * case study labels, footer).
 */
export const site: Site = siteSchema.parse(raw);
