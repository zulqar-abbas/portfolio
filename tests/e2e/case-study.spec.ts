import { expect, test } from "@playwright/test";
import { loadCaseStudies } from "../../lib/content/caseStudies";
import { jebmapReplay } from "../../lib/site/animations";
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

// Catches: the JebMap replay's made-up amounts shown without their visible "SAMPLE DATA" label (label
// dropped, hidden or faded out in the finished frame).
test("the JebMap stage shows its SAMPLE DATA label in the finished frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/jebmap/");
  const label = page.locator(".cs-fig .jm-stage").getByText(jebmapReplay.sample, { exact: true });
  await expect(label).toBeVisible();
  await expect
    .poll(() =>
      label.evaluate((el) => {
        let opacity = 1;
        for (let n: Element | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
        return opacity;
      }),
    )
    .toBe(1);
});

// Catches: the studio replay's final frame (reduced motion / no JS) clipping its chat: the proposal card's top
// cut off by the chat column, or the confirm card pushed out at the bottom, on the home card or the case page.
test("the studio final frame fits the whole exchange inside the chat column at 1300 and 390", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1300, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, scope] of [["/", "#studio"], ["/work/studio/", ".cs-fig"]] as const) {
      await page.goto(path);
      const msgs = page.locator(`${scope} .st-msgs`);
      const proposal = msgs.locator(".st-prop");
      const confirm = msgs.locator(".st-m").last();
      await expect(proposal).toHaveAttribute("data-on", "true");
      await expect(confirm).toHaveAttribute("data-on", "true");
      const [box, top, bottom] = await Promise.all([msgs.boundingBox(), proposal.boundingBox(), confirm.boundingBox()]);
      if (!box || !top || !bottom) throw new Error(`studio chat not rendered at ${width} on ${path}`);
      expect(top.y, `proposal top at ${width} on ${path}`).toBeGreaterThanOrEqual(box.y);
      expect(bottom.y + bottom.height, `confirm bottom at ${width} on ${path}`).toBeLessThanOrEqual(box.y + box.height);
    }
  }
});

// Catches: the studio replay's "Published" toast covering the chat input or the page's own sign-up form (it used to
// sit centred at the canvas bottom, over the form fields), or the chat header's icon and "Studio" title it now sits
// beside, in the reduced-motion final frame and in a live frame just after publish plus a second frame ~600 ms later
// (entrance animation finished), on the home card and the case page, at 1300 and 390.
test("the studio Published toast covers neither the chat input, the page form nor the chat header title", async ({ page }) => {
  test.setTimeout(120_000); // four live runs, each ~10 s until publish
  type Box = { x: number; y: number; width: number; height: number };
  const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  // One synchronous snapshot of every box. In a live run the toast exists only briefly before the replay fades
  // and loops, so separate awaits would race it. Null when the toast is not on screen at that instant.
  const snapshot = (scope: string) =>
    page.evaluate((sc) => {
      const rect = (el: Element | Range) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      const toast = document.querySelector(`${sc} .st-toast`);
      if (!toast) return null;
      const others = [".st-input", ".st-form", ".st-m[data-on]", ".st-chat-h > i"].flatMap((sel) =>
        Array.from(document.querySelectorAll(`${sc} ${sel}`)).map((el) => ({ sel, box: rect(el) })),
      );
      // The header title is a bare text node in .st-chat-h, so measure it with a Range.
      for (const node of Array.from(document.querySelector(`${sc} .st-chat-h`)?.childNodes ?? [])) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        others.push({ sel: ".st-chat-h title text", box: rect(range) });
      }
      return { toast: rect(toast), others };
    }, scope);
  for (const motion of ["reduce", "no-preference"] as const) {
    await page.emulateMedia({ reducedMotion: motion });
    for (const width of [1300, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [path, scope] of [["/", "#studio"], ["/work/studio/", ".cs-fig"]] as const) {
        await page.goto(path);
        await page.locator(`${scope} .st-win`).scrollIntoViewIfNeeded();
        let shot = await snapshot(scope);
        if (motion === "no-preference") {
          // Before the run starts the replay shows its server-rendered final frame (toast already up). Wait for the
          // run to clear it, so the frame below is the toast of a live publish, not the static one.
          for (let tries = 0; shot !== null && tries < 200; tries += 1) {
            await page.waitForTimeout(50);
            shot = await snapshot(scope);
          }
          if (shot !== null) throw new Error(`studio run never started (${width}, ${path})`);
        }
        for (let tries = 0; shot === null && tries < 600; tries += 1) {
          await page.waitForTimeout(50);
          shot = await snapshot(scope);
        }
        if (shot === null) throw new Error(`no Published toast seen (${motion}, ${width}, ${path})`);
        // The toast stays up ~2 s before the loop fades, so a frame 600 ms later is its settled position.
        await page.waitForTimeout(600);
        const later = await snapshot(scope);
        if (later === null) throw new Error(`Published toast gone 600 ms later (${motion}, ${width}, ${path})`);
        for (const [frame, s] of [["first", shot], ["+600ms", later]] as const) {
          for (const o of s.others) {
            expect(overlap(s.toast, o.box), `toast overlaps ${o.sel} (${frame}, ${motion}, ${width}, ${path})`).toBe(false);
          }
        }
      }
    }
  }
});
