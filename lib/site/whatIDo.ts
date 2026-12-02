/**
 * Approved copy for the home page's "What I do" section (R2 prototype, approved as a whole per R41): the four
 * numbered rows (title, description, proof line; row 01 carries the "Core" tag) and the CTA label. The
 * section heading and intro live in `sections.whatIDo` in `./data.ts` (R5: every home section's heading and
 * intro sit under `sections`).
 * Raw and untyped on purpose: `lib/site/data.ts` places it under `site.whatIDo`, where `siteSchema`
 * (`whatIDoSchema` in `./schema.ts`) validates it, so consumers read `site.whatIDo` and never import this
 * module directly. Split out of `data.ts` to keep that file under the 400-line cap.
 * Copy rules apply: no em dashes, straight apostrophes. Row 01's proof is the one new line (R41).
 */
export const rawWhatIDo: unknown = {
  services: [
    {
      number: "01",
      tag: "Core",
      heading: "Make your team AI-native",
      body: "I set up Claude Code for your team: project rules, skills, hooks, and review and verifier agents. Then I teach the team to work with it, the way I work every day.",
      proof: "Rules, skills, guardrails and a 60-minute workshop for every role",
    },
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
