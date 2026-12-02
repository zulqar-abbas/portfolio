import { expect, test, type Page } from "@playwright/test";

/**
 * Overlap sweep (R2 T6): the home page and one case page at the five review widths, light scheme, plus the home
 * page at 390 in dark, reduced motion (replays parked on their final frame). For each listed container, its visible
 * in-flow children must not overlap each other, and the page must not scroll sideways. Containers are the
 * meaningful pairs only (header parts, hero actions vs numbers, card stage vs card text, career summary parts,
 * contract intro vs panel, footer row items), not every node, so the spec stays stable.
 *
 * Limits: it compares in-flow siblings only. Absolutely/fixed positioned overlays are skipped by design, so it cannot
 * see a toast or badge drawn over content. Replay overlays are covered by replay-toasts.spec.ts (every replay toast vs
 * its scene) and case-study.spec.ts (the Studio toast and chat column); nothing here looks inside a replay scene.
 */

const WIDTHS = [390, 768, 1024, 1440, 1920] as const;

/** Containers whose visible direct children must not overlap, per page. */
const CHROME = [".hdr-in", ".hdr-nav", ".foot-contact", ".foot-acts", ".foot-bar .wrap", ".foot-bar nav", "body"];
const PAGES: ReadonlyArray<{ path: string; first: string; containers: readonly string[] }> = [
  {
    path: "/",
    first: ".hero h1",
    containers: [
      ...CHROME,
      "main",
      ".hero",
      ".hero > .grid12",
      ".hero .acts",
      ".nums",
      ".num",
      ".shead",
      ".wk-cases",
      ".wk-case",
      ".wk-txt",
      ".svc",
      ".srow",
      ".cr-tl",
      ".cr-row > summary",
      ".cr-who",
      ".cr-more",
      ".cr-legend",
      ".stk",
      ".stk-sh",
      ".ct",
      ".ct-intro",
      ".ct-cols",
      ".recog",
      ".recog > *",
    ],
  },
  {
    path: "/work/engine/",
    first: ".cs-back",
    containers: [...CHROME, ".cs", ".cs-head", ".cs-meta", ".cs-fig", ".cs-body", ".cs-ba", ".cs-decisions", ".cs-next"],
  },
];

/** One overlap found: the container and short descriptions of the two children. */
type Clash = string;

/**
 * Returns every pair of visible, in-flow direct children of each container (all matches of each selector) whose
 * boxes overlap by more than 1px on both axes (sub-pixel touching edges are not overlaps). Absolutely/fixed
 * positioned children, visually hidden ones (under 2px) and hidden ones are skipped.
 */
function findClashes(page: Page, containers: readonly string[]): Promise<Clash[]> {
  return page.evaluate((sels) => {
    const clashes: string[] = [];
    const label = (el: Element) =>
      `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""} "${(el.textContent ?? "").trim().slice(0, 30)}"`;
    for (const sel of sels) {
      const parents = Array.from(document.querySelectorAll(sel));
      if (parents.length === 0) clashes.push(`${sel}: container not found`);
      for (const parent of parents) {
        const kids = Array.from(parent.children).filter((el) => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return (
            cs.display !== "none" &&
            cs.visibility !== "hidden" &&
            cs.position !== "absolute" &&
            cs.position !== "fixed" &&
            r.width >= 2 &&
            r.height >= 2
          );
        });
        const boxes = kids.map((el) => el.getBoundingClientRect());
        for (let i = 0; i < kids.length; i += 1) {
          for (let j = i + 1; j < kids.length; j += 1) {
            const a = boxes[i];
            const b = boxes[j];
            const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (dx > 1 && dy > 1) clashes.push(`${sel}: ${label(kids[i])} overlaps ${label(kids[j])} (${dx.toFixed(1)}x${dy.toFixed(1)})`);
          }
        }
      }
    }
    return clashes;
  }, containers);
}

/** Light at every width for both pages, plus the home page at 390 in dark (the dark tokens change no metrics, so
 * one phone run is enough to catch a dark-only rule). */
const RUNS = PAGES.flatMap((pg) => [
  ...WIDTHS.map((width) => ({ ...pg, width, scheme: "light" as const })),
  ...(pg.path === "/" ? [{ ...pg, width: 390, scheme: "dark" as const }] : []),
]);

for (const { path, first, containers, width, scheme } of RUNS) {
  // Catches: blocks overlapping at one of the review widths (e.g. hero actions running into the numbers row, a
  // card's text under its replay stage, career summary parts colliding, the contract intro over the panel, the
  // footer's email over the copy button, the sticky header covering the first content) or sideways scroll.
  test(`no overlaps or sideways scroll on ${path} at ${width}px (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, `scrollWidth on ${path} at ${width}`).toBe(width);

    const [header, firstBox] = await Promise.all([page.locator("header").first().boundingBox(), page.locator(first).boundingBox()]);
    if (!header || !firstBox) throw new Error(`header or ${first} not rendered on ${path} at ${width}`);
    expect(firstBox.y, `${first} starts below the header on ${path} at ${width}`).toBeGreaterThanOrEqual(header.y + header.height);

    expect(await findClashes(page, containers)).toEqual([]);
  });
}

/**
 * Text spill (not box overlap): a shrunk flex box can leave its text drawn outside it, which findClashes cannot see
 * because the boxes themselves do not intersect. Checks the header on both pages at two mid widths (phone landscape
 * and small tablet), where the role tag and the nav compete for room.
 */
const SPILL_WIDTHS = [834, 860] as const;
for (const { path } of PAGES) {
  for (const width of SPILL_WIDTHS) {
    // Catches: header brand text spilling over the nav on phone-landscape and tablet widths.
    test(`header text does not spill over the nav on ${path} at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);

      const result = await page.evaluate(() => {
        const spills: string[] = [];
        for (const el of Array.from(document.querySelectorAll("header *"))) {
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden" || cs.overflowX !== "visible") continue;
          if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
            spills.push(`${el.tagName.toLowerCase()}.${String(el.className)} scrollWidth ${el.scrollWidth} > clientWidth ${el.clientWidth}`);
          }
        }
        const brand = document.querySelector(".hdr-brand");
        const nav = document.querySelector(".hdr-nav");
        let textRight = 0;
        for (const el of Array.from(brand?.querySelectorAll("b, span") ?? [])) {
          if (getComputedStyle(el).display === "none") continue;
          const range = document.createRange();
          range.selectNodeContents(el);
          textRight = Math.max(textRight, range.getBoundingClientRect().right);
        }
        return { spills, textRight, navLeft: nav ? nav.getBoundingClientRect().left : 0 };
      });

      expect(result.spills).toEqual([]);
      expect(result.textRight, "brand text right edge vs nav left edge").toBeLessThan(result.navLeft);
    });
  }
}
