import { expect, test } from "@playwright/test";

const PHONE = { width: 390, height: 844 };

// Catches: horizontal scroll on phones (page wider than the viewport), and the career section
// showing the wide graph on a phone or the list on desktop (container-query switch broken).
test("phone has no horizontal scroll and shows the career list; desktop shows the graph", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  for (const path of ["/", "/work/engine/", "/work/ads/", "/work/jebmap/", "/work/studio/", "/does-not-exist/"]) {
    await page.goto(path);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, `scrollWidth on ${path}`).toBe(PHONE.width);
  }

  await page.goto("/");
  await expect(page.getByTestId("career-list")).toBeVisible();
  await expect(page.getByTestId("career-graph")).toBeHidden();

  await page.setViewportSize({ width: 1300, height: 900 });
  await expect(page.getByTestId("career-graph")).toBeVisible();
  await expect(page.getByTestId("career-list")).toBeHidden();
});

// Catches: the career graph clipped inside a scroll box on tablets (720 to 830px viewports), where the
// container is narrower than the graph's 720px minimum but still above the old 640px list switch.
test("tablet shows the career list; wider viewports show a graph with no inner overflow", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");
  await expect(page.getByTestId("career-list")).toBeVisible();
  await expect(page.getByTestId("career-graph")).toBeHidden();

  for (const width of [800, 850, 900, 1024, 1300]) {
    await page.setViewportSize({ width, height: 900 });
    const graph = page.getByTestId("career-graph");
    const list = page.getByTestId("career-list");
    const visible = (await graph.isVisible()) ? graph : list;
    await expect(visible, `a career layout is visible at ${width}px`).toBeVisible();
    const overflow = await visible.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(overflow.scroll, `career layout overflows its box at ${width}px`).toBeLessThanOrEqual(overflow.client);
  }
});

// Catches: sections rendered in the wrong order (R2 prototype order: Selected work straight after the hero numbers, then What I do, then the career path).
test("home sections appear in the approved order", async ({ page }) => {
  await page.goto("/");
  // Each section is named by data-section, else its id, else the id of its heading (the Stack band).
  const names = await page.evaluate(() =>
    Array.from(document.querySelectorAll("main > section")).map(
      (s) => s.getAttribute("data-section") ?? (s.id || s.getAttribute("aria-labelledby") || "?"),
    ),
  );
  expect(names).toEqual(["hero", "work", "services", "path", "stack-heading", "how"]);
});

/** True when two bounding boxes share any area. */
function intersects(a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

// Catches: hero actions overlapping the numbers row on phones.
test("phone: hero buttons, dot line and numbers row do not overlap", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  const hero = page.locator('[data-section="hero"]');
  const boxes = [];
  for (const loc of [hero.locator(".acts .btn").nth(0), hero.locator(".acts .btn").nth(1), hero.locator(".where"), hero.locator(".nums")]) {
    const box = await loc.boundingBox();
    expect(box).not.toBeNull();
    if (box !== null) boxes.push(box);
  }
  expect(boxes).toHaveLength(4);
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      expect(intersects(boxes[i], boxes[j]), `hero box ${i} overlaps box ${j}`).toBe(false);
    }
  }
});
