import { expect, test } from "@playwright/test";

const PHONE = { width: 390, height: 844 };

// Catches: horizontal scroll on phones (page wider than the viewport), and the career section
// showing the wide graph on a phone or the list on desktop (container-query switch broken).
test("phone has no horizontal scroll and shows the career list; desktop shows the graph", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  for (const path of ["/", "/work/engine/"]) {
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
