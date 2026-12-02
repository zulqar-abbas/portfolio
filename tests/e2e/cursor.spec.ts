import { devices, expect, test, type Page } from "@playwright/test";

/**
 * R2c morphing outline cursor (components/ui/Cursor.tsx). On a fine pointer the ring must wrap the hovered snap
 * target; on reduced motion and on touch/coarse pointers the cursor must be fully off: nothing displayed, no
 * `has-cur` class on <html> (which hides the native cursor) and no magnetic transform on a hovered button.
 */

const HEADER_PILL = "header .btn";

/** Hovers the header pill off-centre (where the magnetic pull would move it) and reports the off-state signals. */
async function hoverAndReadOffState(page: Page) {
  await page.goto("/");
  await page.mouse.move(40, 300);
  await page.locator(HEADER_PILL).hover({ position: { x: 6, y: 6 } });
  await page.waitForTimeout(400);
  return {
    hasCur: await page.evaluate(() => document.documentElement.classList.contains("has-cur")),
    transform: await page.locator(HEADER_PILL).evaluate((el) => getComputedStyle(el).transform),
  };
}

// Catches: the ring not snapping to a hovered button, or snapping to the wrong element (e.g. a parent or a stale
// target), on a normal desktop mouse.
test("fine pointer: hovering the header 'Get in touch' wraps the ring around it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.mouse.move(700, 450);
  await page.locator(HEADER_PILL).hover();
  await expect(page.locator("html")).toHaveClass(/\bhas-cur\b/);
  const ring = page.locator(".cur-ring");
  const pill = page.locator(HEADER_PILL);
  await expect
    .poll(
      async () => {
        const [r, b] = await Promise.all([ring.boundingBox(), pill.boundingBox()]);
        if (!r || !b) return "missing";
        const gaps = [b.x - r.x, b.y - r.y, r.x + r.width - (b.x + b.width), r.y + r.height - (b.y + b.height)];
        return gaps.every((g) => g >= -1 && g <= 20) ? "wrapped" : `gaps ${gaps.map((g) => g.toFixed(1)).join(",")}`;
      },
      { timeout: 3000 },
    )
    .toBe("wrapped");
});

// Catches: the cursor's magnetic-button rule (html.has-cur [data-cursor="magnet"]) replacing the `.btn` transition
// shorthand and dropping a property it had (the colour/background hover fade), while adding `transform`.
test("magnetic rule keeps every .btn transition and adds transform", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const read = () => page.locator(HEADER_PILL).evaluate((el) => getComputedStyle(el).transitionProperty.split(", ").sort());
  const without = await read();
  await page.mouse.move(700, 450);
  await page.mouse.move(710, 460);
  await expect(page.locator("html")).toHaveClass(/\bhas-cur\b/);
  const withCur = await read();
  console.log("transition-property without has-cur:", without.join(","), "| with:", withCur.join(","));
  expect(without.length).toBeGreaterThan(0);
  for (const prop of without) expect(withCur, `kept ${prop}`).toContain(prop);
  expect(withCur).toContain("transform");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  // Catches: the custom cursor (and the hidden native cursor or magnetic buttons) still running for visitors who
  // asked the system for reduced motion.
  test("the cursor is off: nothing shown, no has-cur, no magnetic transform", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const state = await hoverAndReadOffState(page);
    expect(state.transform, "hovered button transform").toBe("none");
    expect(state.hasCur, "html.has-cur").toBe(false);
    await expect(page.locator(".cur-ring, .cur-dot")).toHaveCount(0);
  });
});

test.describe("touch, coarse pointer", () => {
  // The phone descriptor minus defaultBrowserType (a describe group cannot switch browsers): touch + mobile
  // viewport, which makes Chromium report a coarse pointer and no hover.
  const { defaultBrowserType: _browser, ...phone } = devices["Pixel 7"];
  test.use(phone);

  // Catches: the custom cursor running on phones and tablets (no hover, coarse pointer), where it would hide the
  // native cursor for mouse-paired tablets and shift buttons under a tap.
  test("the cursor is off: nothing shown, no has-cur, no magnetic transform", async ({ page }) => {
    await page.goto("/");
    const media = await page.evaluate(() => matchMedia("(pointer: coarse)").matches || matchMedia("(hover: none)").matches);
    expect(media, "the device descriptor emulates a coarse pointer or no hover").toBe(true);
    const state = await hoverAndReadOffState(page);
    expect(state.transform, "hovered button transform").toBe("none");
    expect(state.hasCur, "html.has-cur").toBe(false);
    await expect(page.locator(".cur-ring, .cur-dot")).toHaveCount(0);
  });
});
