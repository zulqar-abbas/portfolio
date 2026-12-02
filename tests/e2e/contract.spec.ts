import { expect, test, type Page } from "@playwright/test";
import { site } from "../../lib/site/data";

const { contract: labels } = site.labels;

/** Locators for the two views and the pills on the home page. */
function parts(page: Page) {
  return {
    code: page.getByRole("img", { name: labels.codeAria }),
    plainList: page.locator(".ct-cols"),
    contractRadio: page.getByRole("radio", { name: labels.toggleContract }),
    plainRadio: page.getByRole("radio", { name: labels.togglePlain }),
    plainLabel: page.locator(".ct-tog label", { hasText: labels.togglePlain }),
  };
}

test.describe("working-with-me toggle without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Catches: the toggle needing JavaScript, or both views showing at once.
  test("contract view first; the plain-words label switches views with no JS", async ({ page }) => {
    await page.goto("/");
    const { code, plainList, plainLabel, contractRadio } = parts(page);
    await expect(code).toBeVisible();
    await expect(plainList).toBeHidden();
    await expect(contractRadio).toBeChecked();

    await plainLabel.click();
    await expect(plainList).toBeVisible();
    await expect(page.getByText(site.contract.promises[0], { exact: true })).toBeVisible();
    await expect(code).toBeHidden();

    await page.locator(".ct-tog label", { hasText: labels.toggleContract }).click();
    await expect(code).toBeVisible();
    await expect(plainList).toBeHidden();
  });

  // Catches: the radio group not keyboard-operable (arrow keys), or both views showing at once.
  test("arrow keys move between the views", async ({ page }) => {
    await page.goto("/");
    const { code, plainList, contractRadio } = parts(page);
    await contractRadio.focus();
    await page.keyboard.press("ArrowRight");
    await expect(plainList).toBeVisible();
    await expect(code).toBeHidden();
    await page.keyboard.press("ArrowLeft");
    await expect(code).toBeVisible();
    await expect(plainList).toBeHidden();
  });
});
