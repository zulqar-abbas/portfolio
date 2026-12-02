import { z } from "zod";

const text = z.string().trim().min(1);

/** A calendar month as `"YYYY-MM"` (zero-padded, so lexical order is chronological order). */
export type YearMonth = `${number}-${number}`;

/**
 * Zod schema for a `YearMonth` string. Validates `^\d{4}-(0[1-9]|1[0-2])$` and types the output as
 * the template literal `YearMonth`. Consumers: `roleSchema`, Task 5 timeline math.
 */
export const yearMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected YYYY-MM")
  .transform((v) => v as YearMonth); // regex guarantees the template-literal shape

/**
 * One career role drawn as a bar on the career graph.
 * `end: "now"` means ongoing (the page resolves it via `currentYearMonth`, Task 5). `kind` picks the
 * bar style (build, lead, own). `leadFrom` marks when leading started inside a build role.
 * `companyShort` is an optional short display name (the skills receipt's "Used at" list shows
 * `companyShort ?? company`).
 * `walkedInto` / `leftBehind` fill the detail panel. Consumers: Task 5 timeline, Task 6 career graph.
 */
export const roleSchema = z
  .object({
    id: text,
    company: text,
    companyShort: text.optional(),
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
 * A group of skills; each skill lists the role ids it lights up and a one-line receipt.
 * Consumers: Task 6 skills section (role ids are cross-checked against `roles` in tests).
 */
export const skillGroupSchema = z
  .object({
    name: text,
    skills: z.array(z.object({ name: text, roles: z.array(text), receipt: text }).strict()).min(1),
  })
  .strict();

/** A skill group. See `skillGroupSchema`. */
export type SkillGroup = z.infer<typeof skillGroupSchema>;

const titleDetail = z.object({ title: text, detail: text }).strict();
const section = z.object({ heading: text, intro: text.optional() }).strict();
const textList = z.array(text).min(1);
/** Visual line: `ok` / `bad` get a check or cross glyph added by the component; `plain` gets none. */
const visualLine = z.object({ kind: z.enum(["ok", "bad", "plain"]), text }).strict();

/**
 * Zod schema for all site facts and UI copy. `.strict()` everywhere so a misspelled key fails the
 * build. `headline.emphasis` must be a substring of `headline.text`. `career.defaultRoleId` (the role
 * the career detail card shows before any selection, and without JS) must be an existing role id. `testimonial` is optional and
 * currently absent (nothing renders). `draft: true` marks placeholder copy.
 * Consumers: `lib/site/data.ts` (parse at module load), Tasks 5 to 10.
 */
export const siteSchema = z
  .object({
    name: text,
    shortName: text,
    role: text,
    email: z.email(),
    resumeHref: text,
    links: z.object({ linkedin: z.url(), github: z.url() }).strict(),
    headline: z.object({ text, emphasis: text }).strict(),
    intro: text,
    now: text,
    proof: z.array(titleDetail).min(1),
    roles: z.array(roleSchema).min(1),
    career: z.object({ defaultRoleId: text }).strict(),
    skillGroups: z.array(skillGroupSchema).min(1),
    contract: z.object({ needs: textList, gives: textList, promises: textList }).strict(),
    recognition: z.array(titleDetail).min(1),
    sections: z
      .object({ work: section, career: section, skills: section, contract: section, notes: section, footer: section })
      .strict(),
    labels: z
      .object({
        nav: z.object({ work: text, main: text }).strict(),
        cta: z.object({ email: text, resume: text, copy: text, copied: text, selectAddress: text }).strict(),
        work: z.object({ readCaseStudy: text, visualOk: text, visualBad: text }).strict(),
        career: z
          .object({
            legend: z.object({ build: text, lead: text, own: text }).strict(),
            walkedInto: text,
            leftBehind: text,
            now: text,
            months: z.array(text).length(12),
          })
          .strict(),
        skills: z.object({ hint: text, usedAt: text, clear: text, countOne: text, countMany: text }).strict(),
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
            codeAria: text,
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
        social: z.object({ linkedin: text, github: text }).strict(),
        home: z.object({ proofAria: text, footerLinksAria: text }).strict(),
      })
      .strict(),
    visuals: z
      .object({
        "engine-anim": z.object({ imageAlt: text, chipTitle: text, lines: z.array(visualLine).min(1), caption: text.optional() }).strict(),
        "ads-anim": z
          .object({
            label: text,
            swatches: z.array(z.object({ color: z.string().regex(/^#[0-9a-fA-F]{6}$/), label: text }).strict()).length(3),
          })
          .strict(),
        "jebmap-anim": z
          .object({
            label: text,
            rows: z.array(z.object({ title: text, detail: text, amount: text }).strict()).length(3),
          })
          .strict(),
        "studio-anim": z.object({ label: text, lines: z.array(text).min(1) }).strict(),
      })
      .strict(),
    meta: z.object({ title: text, description: text }).strict(),
    og: z.object({ footer: text, badge: text, initials: text }).strict(),
    notFound: z.object({ heading: text, body: text, home: text }).strict(),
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
    if (!s.headline.text.includes(s.headline.emphasis)) {
      ctx.addIssue({ code: "custom", path: ["headline", "emphasis"], message: "Must be a substring of headline.text" });
    }
  });

/** Validated site facts. See `siteSchema`. */
export type Site = z.infer<typeof siteSchema>;
