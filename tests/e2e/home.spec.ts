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

// Catches: sections rendered in the wrong order (the Stack band belongs right after Selected work, before the career graph).
test("home sections appear in the approved order", async ({ page }) => {
  await page.goto("/");
  const ids = await page.evaluate(() =>
    Array.from(document.querySelectorAll("main > section")).map((s) => s.id || s.getAttribute("aria-labelledby") || s.className),
  );
  const at = (needle: string) => ids.findIndex((id) => id.includes(needle));
  const order = ["what-i-do", "work", "stack-heading", "career", "contract"].map(at);
  expect(order, `section ids: ${ids.join(", ")}`).toEqual([...order].sort((a, b) => a - b));
  expect(order.every((i) => i >= 0), `all found in ${ids.join(", ")}`).toBe(true);
});
