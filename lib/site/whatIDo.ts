/**
 * Approved copy for the home page's "What I do" section (R1 §1, approved 2026-12-02), word for word: the
 * three number cards, the core service card with its dark setup panel, the three service cards and the
 * CTA label. The section heading and intro live in `sections.whatIDo` in `./data.ts` (R5: every home
 * section's heading and intro sit under `sections`).
 * Raw and untyped on purpose: `lib/site/data.ts` places it under `site.whatIDo`, where `siteSchema`
 * (`whatIDoSchema` in `./schema.ts`) validates it, so consumers read `site.whatIDo` and never import this
 * module directly. Split out of `data.ts` to keep that file under the 400-line cap.
 * Copy rules apply: no em dashes, straight apostrophes. The core link's "→" is drawn by CSS (like
 * "Read the case study →"), so it is not part of `core.link`.
 */
export const rawWhatIDo: unknown = {
  products: {
    value: "5",
    label: "products built from scratch",
    sub: "AI-native from day one, built with Claude Code",
    chips: [
      { name: "WOW Webinar", hint: "one website link in, a whole webinar funnel out", href: "/work/engine/" },
      { name: "JebMap", hint: "every rupee explained", href: "/work/jebmap/" },
      { name: "magic-reviewer", hint: "a team of AI agents that reviews AI-written pull requests" },
      { name: "bond-checker", hint: "checks Pakistani prize bonds, with an AI agent as the fallback" },
      {
        name: "Voice Khata",
        hint: "a shared expense book for joint families: say it in English or Urdu, and AI logs it",
      },
    ],
  },
  legacy: {
    value: "3",
    label: "legacy codebases made AI-native",
    sub: "Existing client systems I set up and handed back to their teams",
    steps: [
      { lead: "Rules", text: "for that codebase, in CLAUDE.md and rule files" },
      { lead: "Skills", text: "for the team's flow: plan, review, ship" },
      { lead: "Guardrails:", text: "hooks that block risky commands, a verifier agent that checks the work" },
      { lead: "Training:", text: "a 60-minute workshop for every role" },
    ],
  },
  agents: {
    value: "~30",
    label: "agents in one production pipeline",
    sub: "One website link in, a whole webinar funnel out",
    dotCount: 30,
    line: "Every handoff typed and checked at startup.",
  },
  core: {
    kicker: "Core service",
    heading: "Make your team AI-native",
    body: "I set up Claude Code for your team: project rules, skills, hooks, and review and verifier agents. Then I teach the team to work with it, the way I work every day.",
    result: "It's the setup I use on my own work every day, not a slide deck.",
    link: "Tell me about your team",
    panel: {
      comment: "# your repo, set up",
      rows: [
        { path: "CLAUDE.md", note: "rules for this codebase" },
        { path: "skills/", note: "review · plan · ship" },
        { path: "hooks/", note: "guard · format" },
        { path: "agents/", note: "verifier" },
      ],
      done: "✓ team workshop · 60 min, every role",
    },
    projects: ["WOW Webinar", "JebMap", "magic-reviewer", "bond-checker", "Voice Khata"],
    legacyProjects: "+ 3 legacy codebases",
  },
  services: [
    {
      number: "02",
      heading: "AI products and agent systems, built for production",
      body: "Typed handoffs, tracing and evals from day one, so problems show up in testing, not in front of your customers.",
      proof: "~30-agent pipeline at WOW Webinar",
    },
    {
      number: "03",
      heading: "Make your AI-built app production-ready",
      body: "Built it with Lovable, Cursor, Bolt or Replit? I audit it, harden security and performance, add the tests it's missing, and get it launched.",
      proof: "Hundreds of pull requests reviewed as a tech lead",
    },
    {
      number: "04",
      heading: "AI architecture and code reviews",
      body: "A written plan of what's risky and what to fix first, from someone who wrote the benchmark tasks frontier models are judged on.",
      proof: "Terminal Bench 1.0 and 2.0",
    },
  ],
  cta: "Tell me what you're building",
};
