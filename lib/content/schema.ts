import { z } from "zod";

/**
 * Visual slots a case study renders (home card and case page figure). Each slot maps to its replay
 * animation in `components/work/CaseVisual.tsx`. Consumers: `caseStudyMetaSchema`, `CaseVisual`.
 */
export const caseVisuals = ["engine-anim", "ads-anim", "jebmap-anim", "studio-anim"] as const;

const text = z.string().trim().min(1);

/**
 * Zod schema for case study frontmatter (`content/work/*.mdx`).
 *
 * Behaviour: `.strict()` so unknown or misspelled keys fail the build. `role`, `when`,
 * `lede`, `tldr` and one of `team` / `status` (the third facts-row cell) are required only when `hasPage` is true (card-only studies take role/when
 * from their kicker). `kicker` is the home card kicker; `pageKicker` (optional) overrides it in the case
 * page header (page shows `labels.kickerPrefix` + `pageKicker ?? kicker`). `draft` defaults to false.
 * Consumers: `lib/content/caseStudies.ts` (validation), `CaseCard`, `app/page.tsx`, `app/work/[slug]/page.tsx`.
 */
export const caseStudyMetaSchema = z
  .object({
    slug: text,
    title: text,
    kicker: text,
    pageKicker: text.optional(),
    role: text.optional(),
    when: text.optional(),
    team: text.optional(),
    status: text.optional(),
    stack: z.array(text).min(1),
    summary: text,
    problem: text,
    outcome: text,
    tldr: z.array(text).default([]),
    order: z.number().int(),
    hasPage: z.boolean(),
    published: z.boolean(),
    visual: z.enum(caseVisuals),
    lede: text.optional(),
    draft: z.boolean().default(false),
  })
  .strict()
  .superRefine((meta, ctx) => {
    if (!meta.hasPage) return;
    for (const key of ["role", "when", "lede"] as const) {
      if (meta[key] === undefined) {
        ctx.addIssue({ code: "custom", path: [key], message: `Required when hasPage is true` });
      }
    }
    if (meta.team === undefined && meta.status === undefined) {
      ctx.addIssue({ code: "custom", path: ["team"], message: "Needs `team` or `status` when hasPage is true" });
    }
    if (meta.tldr.length < 1) {
      ctx.addIssue({ code: "custom", path: ["tldr"], message: "Needs at least 1 item when hasPage is true" });
    }
  });

/** Validated case study frontmatter. */
export type CaseStudyMeta = z.infer<typeof caseStudyMetaSchema>;
