import { z } from "zod";

const text = z.string().trim().min(1);

/** A calendar month as `"YYYY-MM"` (zero-padded, so lexical order is chronological order). */
export type YearMonth = `${number}-${number}`;

/**
 * Zod schema for a `YearMonth` string. Validates `^\d{4}-(0[1-9]|1[0-2])$` and types the output as
 * the template literal `YearMonth`. Consumers: `roleSchema`, `lib/career/` timeline math.
 */
export const yearMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected YYYY-MM")
  .transform((v) => v as YearMonth); // regex guarantees the template-literal shape

/**
 * One career role drawn as a bar on the career graph.
 * `end: "now"` means ongoing (the page resolves it via `currentYearMonth` in `lib/career/now.ts`). `kind` picks the
 * bar style (build, lead, own). `leadFrom` marks when leading started inside a build role.
 * `walkedInto` / `leftBehind` fill the detail panel. Consumers: `lib/career/` timeline, `components/career/`.
 */
export const roleSchema = z
  .object({
    id: text,
    company: text,
    title: text,
    start: yearMonthSchema,
    end: z.union([yearMonthSchema, z.literal("now")]),
    kind: z.enum(["build", "lead", "own"]),
    leadFrom: yearMonthSchema.optional(),
    flag: text.optional(),
    walkedInto: text,
    leftBehind: text,
  })
  .strict();

/** A career role. See `roleSchema`. */
export type Role = z.infer<typeof roleSchema>;

/**
 * Zod schema for the Stack band (R1 §3; raw data in `./stack.ts`): groups of tool names, in column
 * order; `main` marks the items shown bold. Consumers: `siteSchema` (as `stack`), `components/home/StackBand.tsx`.
 */
export const stackSchema = z
  .array(
    z
      .object({ group: text, items: z.array(z.object({ name: text, main: z.boolean() }).strict()).min(1) })
      .strict(),
  )
  .min(1);

/** The validated Stack groups. See `stackSchema`. */
export type StackGroups = z.infer<typeof stackSchema>;

const titleDetail = z.object({ title: text, detail: text }).strict();
const section = z.object({ heading: text, intro: text.optional() }).strict();
/** Section whose approved copy always includes an intro (the footer). */
const sectionWithIntro = section.extend({ intro: text }).strict();
const textList = z.array(text).min(1);

/** A number card's headline: the big value, its label (the card heading) and the muted sub-line. */
const numberCard = { value: text, label: text, sub: text };

/**
 * Zod schema for the "What I do" section copy (R1 §1; raw data in `./whatIDo.ts`). Card 1 chips carry a
 * one-line `hint`; `href` (a site-root path such as `/work/engine/`) makes the chip a link, otherwise it
 * renders as a button. Card 2 `steps` render as an ordered list with a bold `lead`. Card 3 `dotCount` sets the
 * decorative dot grid. `core.panel` is the dark monospace setup panel: `rows` paths are padded to one column
 * at render time. Consumers: `siteSchema` (as `whatIDo`), `components/home/WhatIDo.tsx` and its parts.
 */
export const whatIDoSchema = z
  .object({
    products: z
      .object({
        ...numberCard,
        chips: z
          .array(z.object({ name: text, hint: text, href: z.string().regex(/^\/\S*$/).optional() }).strict())
          .min(1),
      })
      .strict(),
    legacy: z.object({ ...numberCard, steps: z.array(z.object({ lead: text, text }).strict()).min(1) }).strict(),
    agents: z.object({ ...numberCard, dotCount: z.number().int().min(1).max(60), line: text }).strict(),
    core: z
      .object({
        kicker: text,
        heading: text,
        body: text,
        result: text,
        link: text,
        panel: z
          .object({ comment: text, rows: z.array(z.object({ path: text, note: text }).strict()).min(1), done: text })
          .strict(),
        projects: textList,
        legacyProjects: text,
      })
      .strict(),
    services: z.array(z.object({ number: text, heading: text, body: text, proof: text }).strict()).min(1),
    cta: text,
  })
  .strict();

/** Validated "What I do" copy. See `whatIDoSchema`. */
export type WhatIDo = z.infer<typeof whatIDoSchema>;

/**
 * Zod schema for all site facts and UI copy. `.strict()` everywhere so a misspelled key fails the
 * build. `headline.emphasis` must be a substring of `headline.text`. `career.defaultRoleId` (the role
 * the career detail card shows before any selection, and without JS) must be an existing role id. `testimonial` is optional and
 * currently absent (nothing renders). `draft: true` would mark placeholder copy (the production build is
 * blocked while it is true, see `scripts/check-drafts.mjs`); it is `false` now that all copy is approved.
 * Consumers: `lib/site/data.ts` (parse at module load); every reader of `site` gets the parsed type.
 */
export const siteSchema = z
  .object({
    name: text,
    role: text,
    shortRole: text,
    email: z.email(),
    resumeHref: text,
    links: z.object({ linkedin: z.url(), github: z.url() }).strict(),
    headline: z.object({ text, emphasis: text }).strict(),
    intro: text,
    introEmphasis: text,
    now: text,
    numbers: z.array(z.object({ value: text, label: text, sub: text }).strict()).length(3),
    roles: z.array(roleSchema).min(1),
    career: z.object({ defaultRoleId: text }).strict(),
    stack: stackSchema,
    contract: z.object({ needs: textList, gives: textList, promises: textList }).strict(),
    recognition: z.array(titleDetail).min(1),
    whatIDo: whatIDoSchema,
    sections: z
      .object({
        whatIDo: sectionWithIntro,
        work: section,
        career: section,
        stack: sectionWithIntro,
        contract: section,
        notes: section,
        footer: sectionWithIntro,
      })
      .strict(),
    labels: z
      .object({
        nav: z.object({ main: text, work: text, services: text, path: text, how: text }).strict(),
        cta: z
          .object({ email: text, resume: text, copy: text, copyShort: text, copied: text, selectAddress: text })
          .strict(),
        work: z.object({ readCaseStudy: text }).strict(),
        career: z
          .object({
            legend: z.object({ build: text, lead: text, own: text }).strict(),
            walkedInto: text,
            leftBehind: text,
            now: text,
            months: z.array(text).length(12),
          })
          .strict(),
        contract: z
          .object({
            fileName: text,
            viewGroup: text,
            toggleContract: text,
            togglePlain: text,
            needsHeading: text,
            givesHeading: text,
            promisesHeading: text,
            interfaceName: text,
            codeComment: text,
          })
          .strict(),
        caseStudy: z
          .object({
            tldrHeading: text,
            role: text,
            when: text,
            team: text,
            status: text,
            stack: text,
            kickerPrefix: text,
            allWork: text,
            nextCaseStudy: text,
            moreWorkAria: text,
            decisionPrefix: text,
            before: text,
            after: text,
          })
          .strict(),
        social: z.object({ linkedin: text, github: text, resume: text }).strict(),
        footer: z.object({ kicker: text, copyright: text }).strict(),
        home: z.object({ numbersAria: text, footerLinksAria: text }).strict(),
      })
      .strict(),
    visuals: z
      .object({
        "engine-anim": z.object({ caption: text.optional() }).strict(),
        "ads-anim": z.object({ caption: text.optional() }).strict(),
        "jebmap-anim": z.object({ caption: text.optional() }).strict(),
        "studio-anim": z.object({ caption: text.optional() }).strict(),
      })
      .strict(),
    meta: z.object({ title: text, description: text }).strict(),
    og: z.object({ footer: text, badge: text, initials: text }).strict(),
    notFound: z.object({ heading: text, home: text }).strict(),
    testimonial: z.object({ quote: text, name: text, role: text }).strict().optional(),
    draft: z.boolean(),
  })
  .strict()
  .superRefine((s, ctx) => {
    const seen = new Set<string>();
    s.roles.forEach((r, i) => {
      if (seen.has(r.id)) ctx.addIssue({ code: "custom", path: ["roles", i, "id"], message: `Duplicate role id "${r.id}"` });
      seen.add(r.id);
    });
    if (!seen.has(s.career.defaultRoleId)) {
      ctx.addIssue({ code: "custom", path: ["career", "defaultRoleId"], message: `Unknown role id "${s.career.defaultRoleId}"` });
    }
    if (!s.intro.includes(s.introEmphasis)) {
      ctx.addIssue({ code: "custom", path: ["introEmphasis"], message: "Must be a substring of intro" });
    }
    if (!s.headline.text.includes(s.headline.emphasis)) {
      ctx.addIssue({ code: "custom", path: ["headline", "emphasis"], message: "Must be a substring of headline.text" });
    }
  });

/** Validated site facts. See `siteSchema`. */
export type Site = z.infer<typeof siteSchema>;
