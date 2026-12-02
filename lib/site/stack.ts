/**
 * Approved copy for the home page's Stack card (R1 §3, approved 2026-12-02), word for word: six groups of
 * tools, in column order. `main: true` marks the spec's starred items, which render bold (`<strong>`); the
 * star itself is a marker, not copy. The card heading and the "Bold is what I use most" line live in
 * `sections.stack` in `./data.ts`.
 * Raw and untyped on purpose: `lib/site/data.ts` places it under `site.stack`, where `siteSchema`
 * (`stackSchema` in `./schema.ts`) validates it, so consumers read `site.stack` and never import this
 * module directly. Copy rules apply: no em dashes (the "→" in the .NET item is an arrow, not a dash).
 */
const main = (name: string) => ({ name, main: true });
const other = (name: string) => ({ name, main: false });

export const rawStack: unknown = [
  {
    group: "Agents & LLMs",
    items: [
      main("Multi-agent pipelines"),
      main("Typed agent contracts"),
      other("Claude Agent SDK · MCP"),
      other("OpenAI · Anthropic APIs"),
      other("Arabic generation"),
    ],
  },
  {
    group: "Evals",
    items: [main("Eval suites"), other("Benchmarks"), other("Model bake-offs"), other("Tracing · cost logging")],
  },
  {
    group: "Backend",
    items: [
      main("TypeScript · Node.js"),
      other("NestJS · Express"),
      other("BullMQ · Redis"),
      other(".NET → Node migration"),
    ],
  },
  {
    group: "Data",
    items: [main("PostgreSQL · Supabase"), other("OpenSearch"), other("MySQL · MongoDB")],
  },
  {
    group: "Cloud & front end",
    items: [other("AWS"), other("GCP · GKE"), main("React · Next.js"), other("Angular")],
  },
  {
    group: "How I build",
    items: [main("Claude Code · AI-native engineering")],
  },
];
