import { expect, test, type Locator, type Page } from "@playwright/test";
import { site } from "../../lib/site/data";

const { contract: labels } = site.labels;

/** Locators for the two views and the pills on the home page. */
function parts(page: Page) {
  return {
    code: page.locator(".ct-code"),
    plainList: page.locator(".ct-cols"),
    contractRadio: page.getByRole("radio", { name: labels.toggleContract }),
    plainRadio: page.getByRole("radio", { name: labels.togglePlain }),
    plainLabel: page.locator(".ct-tog label", { hasText: labels.togglePlain }),
  };
}

/**
 * The plain-words columns are never `display: none` (R35: screen readers always read them), so
 * Playwright's `toBeVisible` / `toBeHidden` can't tell the two states apart. What a sighted user sees
 * is the box size: visually hidden is the 1px sr-only box, shown is a real column layout.
 */
async function expectOnScreen(plainList: Locator, onScreen: boolean): Promise<void> {
  await expect
    .poll(async () => {
      const box = await plainList.boundingBox();
      return box !== null && box.width > 100 && box.height > 100;
    })
    .toBe(onScreen);
}

test.describe("working-with-me toggle without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Catches: the toggle needing JavaScript, or both views showing at once.
  test("contract view first; the plain-words label switches views with no JS", async ({ page }) => {
    await page.goto("/");
    const { code, plainList, plainLabel, contractRadio } = parts(page);
    await expect(code).toBeVisible();
    await expectOnScreen(plainList, false);
    await expect(contractRadio).toBeChecked();

    await plainLabel.click();
    await expectOnScreen(plainList, true);
    await expect(page.getByText(site.contract.promises[0], { exact: true })).toBeVisible();
    await expect(code).toBeHidden();

    await page.locator(".ct-tog label", { hasText: labels.toggleContract }).click();
    await expect(code).toBeVisible();
    await expectOnScreen(plainList, false);
  });

  // Catches: the radio group not keyboard-operable (arrow keys), or both views showing at once.
  test("arrow keys move between the views", async ({ page }) => {
    await page.goto("/");
    const { code, plainList, contractRadio } = parts(page);
    await contractRadio.focus();
    await page.keyboard.press("ArrowRight");
    await expectOnScreen(plainList, true);
    await expect(code).toBeHidden();
    await page.keyboard.press("ArrowLeft");
    await expect(code).toBeVisible();
    await expectOnScreen(plainList, false);
  });
});

// Catches: screen-reader users getting only a generic label instead of the contract text.
test("the needs, gives and promises lists are in the accessibility tree in the default code view", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".ct");
  await expect(parts(page).contractRadio).toBeChecked();
  await expect(card.getByRole("list")).toHaveCount(3);
  for (const line of [...site.contract.needs, ...site.contract.gives, ...site.contract.promises]) {
    await expect(card.getByRole("listitem").filter({ hasText: line })).toHaveCount(1);
  }
  await expect(card.getByRole("heading", { name: labels.needsHeading })).toHaveCount(1);
  await expect(card.getByRole("img")).toHaveCount(0);
});
