import { expect, test, type Page } from "@playwright/test";

/**
 * One layout system (R2e): the site chrome and the case study pages sit on the same container as the home page.
 * Edges are measured on the built site at the review widths that matter for the container: 1440 (inside the
 * 1160px max) and 2000 (centred, with free space either side).
 */

const CASE_PATHS = ["/work/engine/", "/work/ads/", "/work/jebmap/", "/work/studio/"] as const;

type Edges = { brandLeft: number; navRight: number };

/** The header brand's left edge and the last header nav item's right edge, in page pixels. */
function headerEdges(page: Page): Promise<Edges> {
  return page.evaluate(() => {
    const brand = document.querySelector(".hdr-brand");
    const items = document.querySelectorAll(".hdr-nav > *");
    const last = items[items.length - 1];
    if (!brand || !last) throw new Error("header brand or nav not found");
    return { brandLeft: brand.getBoundingClientRect().left, navRight: last.getBoundingClientRect().right };
  });
}

/** Left edge of the first element matching `selector`. */
function leftEdge(page: Page, selector: string): Promise<number> {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`${sel} not found`);
    return el.getBoundingClientRect().left;
  }, selector);
}

// Catches: a case-page rule (the old `body:has(main.cs)` 900px column) narrowing the header, so the brand and the
// last nav item jump inwards when you click from the home page into a case study.
test("the header brand and nav edges are identical on the home page and every case page", async ({ page }) => {
  for (const width of [1440, 2000]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const home = await headerEdges(page);
    for (const path of CASE_PATHS) {
      await page.goto(path);
      const edges = await headerEdges(page);
      expect(edges.brandLeft, `brand left on ${path} at ${width}`).toBeCloseTo(home.brandLeft, 0);
      expect(edges.navRight, `nav right on ${path} at ${width}`).toBeCloseTo(home.navRight, 0);
    }
  }
});

// Catches: the footer contact column narrowing on case pages (the footer heading starting 130px further in than on
// the home page), which makes the same footer look like two different footers.
test("the footer heading starts at the same left edge on the home page and a case page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const home = await leftEdge(page, ".foot h2");
  await page.goto("/work/ads/");
  expect(await leftEdge(page, ".foot h2")).toBeCloseTo(home, 0);
});

// Catches: case study content using its own container (the old centred 900px column) instead of the home grid, so the
// page title starts 130px right of the home title and the two pages read as different sites.
test("the case study h1 starts at the home page h1 left edge at 1440", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const home = await leftEdge(page, "main h1");
  for (const path of CASE_PATHS) {
    await page.goto(path);
    expect(await leftEdge(page, "main h1"), `h1 left on ${path}`).toBeCloseTo(home, 0);
  }
});
