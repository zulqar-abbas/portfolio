import { expect, test, type Page } from "@playwright/test";

const PHONE = { width: 390, height: 844 };

// Catches: horizontal scroll on phones (page wider than the viewport) on the home page, case pages or the 404.
test("phone has no horizontal scroll", async ({ page }) => {
  await page.setViewportSize(PHONE);
  for (const path of ["/", "/work/engine/", "/work/ads/", "/work/jebmap/", "/work/studio/", "/does-not-exist/"]) {
    await page.goto(path);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, `scrollWidth on ${path}`).toBe(PHONE.width);
  }
});

/** A career row by role id, and its "Walked into / Left behind" body. */
function careerRow(page: Page, id: string) {
  const row = page.locator(`#path details[data-role-id="${id}"]`);
  return { summary: row.locator("summary"), body: row.locator(".cr-more") };
}

// Catches: career rows not operable from the keyboard (summary taken out of the tab order, or Enter/Space not
// opening the row), so keyboard users can't read what a role walked into and left behind.
test("career: Tab reaches a closed row's summary and Enter or Space opens it", async ({ page }) => {
  await page.goto("/");
  const wow = careerRow(page, "wow");
  const turing = careerRow(page, "turing");
  const dive = careerRow(page, "dive");
  await expect(wow.body).toBeVisible();
  await expect(turing.body).toBeHidden();
  await expect(dive.body).toBeHidden();

  await wow.summary.focus();
  await page.keyboard.press("Tab");
  await expect(turing.summary).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(turing.body).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(dive.summary).toBeFocused();
  await page.keyboard.press("Space");
  await expect(dive.body).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Catches: career rows that only open with JS (e.g. a click handler replacing <details>, or the summary
  // not receiving clicks), leaving every closed role unreadable for no-JS visitors.
  test("career: clicking a closed row's summary opens it", async ({ page }) => {
    await page.goto("/");
    const autolabs = careerRow(page, "autolabs");
    await expect(autolabs.body).toBeHidden();
    await autolabs.summary.click();
    await expect(autolabs.body).toBeVisible();
  });
});

// Catches: sections rendered in the wrong order (R2 prototype order: Selected work straight after the hero numbers, then What I do, then the career path with the Stack card inside it).
test("home sections appear in the approved order", async ({ page }) => {
  await page.goto("/");
  // Each section is named by data-section, else its id, else the id of its heading.
  const names = await page.evaluate(() =>
    Array.from(document.querySelectorAll("main > section")).map(
      (s) => s.getAttribute("data-section") ?? (s.id || s.getAttribute("aria-labelledby") || "?"),
    ),
  );
  expect(names).toEqual(["hero", "work", "services", "path", "how"]);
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

// Catches: a replay stage that does not open its case study when clicked (the card link's overlay missing, or a
// replay layer drawn above it swallowing the click), so the most eye-catching part of each card is a dead end.
test("clicking a card's replay stage opens that case study", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const slug of ["engine", "ads", "jebmap", "studio"]) {
    await page.goto("/");
    const stage = page.locator(`#${slug} .wk-vis`);
    await stage.scrollIntoViewIfNeeded();
    const box = await stage.boundingBox();
    if (box === null) throw new Error(`${slug} stage not rendered`);
    // A raw mouse click at the stage centre: Playwright's locator click would refuse because the overlay (the link)
    // is what receives the pointer there, which is exactly the behaviour under test.
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page, `${slug} stage click`).toHaveURL(new RegExp(`/work/${slug}/$`));
  }
});
