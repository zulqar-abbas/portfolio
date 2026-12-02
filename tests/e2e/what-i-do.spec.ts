import { expect, test, type Locator, type Page } from "@playwright/test";

const DESKTOP = { width: 1300, height: 900 };
const PHONE = { width: 390, height: 844 };
/** A non-link chip (rendered as a button) and the link chip just before it in the tab order. */
const CHIP = "magic-reviewer";
const PREVIOUS_CHIP = "JebMap";

/**
 * True when the element occupies real space on screen. The resting hint is visually hidden with a 1px clip
 * (still read by screen readers), which Playwright's toBeVisible() counts as visible, so measure instead.
 */
async function isShown(el: Locator): Promise<boolean> {
  const box = await el.boundingBox();
  return box !== null && box.width > 40 && box.height > 8;
}

/** The hint element a chip points at with aria-describedby. */
async function hintOf(page: Page, chip: Locator): Promise<Locator> {
  const id = await chip.getAttribute("aria-describedby");
  expect(id, "chip has aria-describedby").toBeTruthy();
  return page.locator(`[id="${id}"]`);
}

/** Puts focus on the chip before CHIP, then presses Tab, as a keyboard user would reach CHIP. */
async function tabToChip(page: Page): Promise<Locator> {
  const section = page.locator("#what-i-do");
  await section.getByRole("link", { name: PREVIOUS_CHIP, exact: true }).focus();
  await page.keyboard.press("Tab");
  const chip = section.getByRole("button", { name: CHIP, exact: true });
  await expect(chip).toBeFocused();
  return chip;
}

// Catches: a chip hint that only appears on mouse hover (keyboard users never see it on desktop).
test("desktop: tabbing to a chip reveals its hint", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/");
  const chip = page.locator("#what-i-do").getByRole("button", { name: CHIP, exact: true });
  const hint = await hintOf(page, chip);
  expect(await isShown(hint), "hint hidden before focus").toBe(false);
  await tabToChip(page);
  expect(await isShown(hint), "hint shown on keyboard focus").toBe(true);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Catches: hints that depend on a client script (blank or unreachable when JS is off or fails to load).
  test("the hint is in the page and tabbing to its chip reveals it", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const chip = await tabToChip(page);
    const hint = await hintOf(page, chip);
    await expect(hint).toHaveText(/\S/);
    expect(await isShown(hint), "hint shown on keyboard focus without JS").toBe(true);
  });
});

// Catches: hints hidden behind hover/focus on phones, where there is no hover (R1 §1: a visible line under each chip).
test("phone: every hint is a visible line under its chip", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  const section = page.locator("#what-i-do");
  const chips = section.locator("[aria-describedby]");
  await expect(chips).toHaveCount(5);
  for (const chip of await chips.all()) {
    const hint = await hintOf(page, chip);
    expect(await isShown(hint), `hint for "${await chip.textContent()}" shown`).toBe(true);
    const chipBox = await chip.boundingBox();
    const hintBox = await hint.boundingBox();
    expect(chipBox !== null && hintBox !== null && hintBox.y >= chipBox.y + chipBox.height - 1, "hint sits under its chip").toBe(true);
  }
});

// Catches: a CSS cascade change silently restyling the service numbers or proof lines.
test("desktop: service numbers are small labels and proof lines are ink, 14.5px, pinned to the card bottom", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/");
  const styles = await page.evaluate(() => {
    const ink = getComputedStyle(document.body).color;
    return Array.from(document.querySelectorAll(".wd-three article")).map((card) => {
      const num = card.querySelector(".wd-n");
      const result = card.querySelector(".wd-result");
      if (num === null || result === null) throw new Error("service card is missing its number or proof line");
      const cs = getComputedStyle(result);
      const cardBox = card.getBoundingClientRect();
      const cardCs = getComputedStyle(card);
      const innerBottom = cardBox.bottom - parseFloat(cardCs.paddingBottom);
      return {
        numSize: getComputedStyle(num).fontSize,
        resultSize: cs.fontSize,
        resultColor: cs.color,
        // The ink token is what the body text colour resolves to, so compare against it.
        isInk: cs.color === ink,
        gapToBottom: Math.abs(innerBottom - result.getBoundingClientRect().bottom),
      };
    });
  });
  expect(styles).toHaveLength(3);
  for (const s of styles) {
    expect(s.numSize, "service number size").toBe("12.5px");
    expect(s.resultSize, "proof line size").toBe("14.5px");
    expect(s.isInk, `proof line colour ${s.resultColor} is ink`).toBe(true);
    expect(s.gapToBottom, "proof line sits at the card bottom").toBeLessThanOrEqual(3);
  }
});
