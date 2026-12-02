import { expect, test } from "@playwright/test";
import { loadCaseStudies } from "../../lib/content/caseStudies";
import { site } from "../../lib/site/data";

const studies = loadCaseStudies();
const byslug = (slug: string) => {
  const s = studies.find((x) => x.slug === slug);
  if (!s) throw new Error(`fixture study ${slug} missing`);
  return s;
};

// Catches: case study routes not generated, rendered without their TL;DR box or next link, or
// generated for slugs that are not case studies (an unknown slug must 404).
test("case study pages exist only for studies with hasPage", async ({ page }) => {
  const engine = byslug("engine");
  const res = await page.goto("/work/engine/");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: engine.title })).toBeVisible();
  await expect(page.getByTestId("tldr").getByRole("listitem")).toHaveCount(3);
  await expect(page.getByText(site.labels.caseStudy.nextCaseStudy)).toBeVisible();

  const ads = await page.goto("/work/ads/");
  expect(ads?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: byslug("ads").title })).toBeVisible();

  const jebmap = await page.goto("/work/jebmap/");
  expect(jebmap?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: byslug("jebmap").title })).toBeVisible();

  const studio = await page.goto("/work/studio/");
  expect(studio?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: byslug("studio").title })).toBeVisible();

  const unknown = await page.goto("/work/does-not-exist/");
  expect(unknown?.status()).toBe(404);
});
