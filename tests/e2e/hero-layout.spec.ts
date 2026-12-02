import { expect, test } from "@playwright/test";

declare global {
  interface Window {
    /** Calls to the stubbed `document.startViewTransition` (STUB_VIEW_TRANSITION below). */
    __vtCalls: number;
    /** Transition types passed to each stubbed call, in order (empty for the callback form). */
    __vtTypes: string[][];
  }
}

/**
 * Hero layout (R2d, prototype v8). Desktop: the portrait takes the hero text block's exact height, so the top of the
 * hair (the trimmed image's top edge) is level with the h1 top and the panel's bottom with the "Get in touch" button's
 * bottom. The phone layout (portrait above the text) is checked in overlap.spec.ts and below without JS; the animated
 * switch across 820px is checked with reduced motion (it must not start a view transition).
 */

const DESKTOP = [1280, 1440, 1920] as const;
for (const width of DESKTOP) {
  // Catches: the desktop portrait drifting off the text block (the cell adding its own height, the box centring
  // instead of pinning top-right, the person anchored to the bottom, or an untrimmed image with empty rows above the
  // hair), so the hair no longer starts level with the h1 or the panel ends above/below the buttons.
  test(`desktop portrait lines up with the h1 top and the button bottom at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const r = (sel: string) => document.querySelector(sel)?.getBoundingClientRect();
      return {
        imgTop: r(".portrait .person img")?.top ?? NaN,
        h1Top: r(".hero h1")?.top ?? NaN,
        panelBottom: r(".portrait .panel")?.bottom ?? NaN,
        btnBottom: r(".hero .acts .btn")?.bottom ?? NaN,
      };
    });
    expect(Math.abs(m.imgTop - m.h1Top), `image top ${m.imgTop} vs h1 top ${m.h1Top}`).toBeLessThanOrEqual(2);
    expect(Math.abs(m.panelBottom - m.btnBottom), `panel bottom ${m.panelBottom} vs button bottom ${m.btnBottom}`).toBeLessThanOrEqual(2);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Catches: the phone hero layout depending on the JS-set `html.narrow` class only (the `html:not(.js)` media-query
  // fallback missing or mis-scoped), so no-JS phones get the desktop grid with the portrait squeezed beside the text.
  test("phone layout still puts the portrait above the h1 at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const [fig, h1] = await Promise.all([page.locator(".portrait").boundingBox(), page.locator(".hero h1").boundingBox()]);
    if (!fig || !h1) throw new Error("portrait or h1 not rendered");
    expect(fig.y + fig.height, "portrait bottom vs h1 top").toBeLessThanOrEqual(h1.y);
    expect(fig.width, "portrait width at 390 without JS").toBeGreaterThanOrEqual(335);
  });
});

/**
 * Stubs `document.startViewTransition` before any page script runs: counts its calls on `window.__vtCalls` and records
 * the transition types of each call on `window.__vtTypes`. Accepts both the callback and the `{ update, types }` form.
 */
const STUB_VIEW_TRANSITION = () => {
  window.__vtCalls = 0;
  window.__vtTypes = [];
  Object.defineProperty(document, "startViewTransition", {
    configurable: true,
    value: (arg?: (() => void) | { update?: (() => void) | null; types?: string[] | null }) => {
      window.__vtCalls += 1;
      const update = typeof arg === "function" ? arg : arg?.update;
      window.__vtTypes.push(typeof arg === "function" || !arg?.types ? [] : [...arg.types]);
      update?.();
      const done = Promise.resolve();
      return { finished: done, ready: done, updateCallbackDone: done, skipTransition: () => {} };
    },
  });
};

/** Resizes from desktop to phone width and back, returning the `narrow` class after each step and the stub's calls. */
async function crossBreakpoint(page: import("@playwright/test").Page) {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("load");
  const before = await page.evaluate(() => document.documentElement.classList.contains("narrow"));
  await page.setViewportSize({ width: 390, height: 900 });
  await page.waitForFunction(() => document.documentElement.classList.contains("narrow"));
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.waitForFunction(() => !document.documentElement.classList.contains("narrow"));
  const { calls, types } = await page.evaluate(() => ({ calls: window.__vtCalls, types: window.__vtTypes }));
  return { before, calls, types };
}

// Catches: the breakpoint switch animating under reduced motion (calling startViewTransition regardless of the
// preference), or the class toggle being skipped when the transition is not used.
test("reduced motion switches the hero layout without a view transition", async ({ page }) => {
  await page.addInitScript(STUB_VIEW_TRANSITION);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { before, calls } = await crossBreakpoint(page);
  expect(before, "desktop starts without html.narrow").toBe(false);
  expect(calls, "startViewTransition calls under reduced motion").toBe(0);
});

// Control for the test above: with motion allowed the same resizes go through startViewTransition (twice), so a
// zero count under reduced motion means the preference was honoured, not that the stub never ran.
// Catches: the switch never animating, or starting untyped transitions (hero.css scopes every hero transition rule to
// the `hero-layout` type, so an untyped call would fall back to the default root cross-fade).
test("motion allowed switches the hero layout inside a typed view transition", async ({ page }) => {
  await page.addInitScript(STUB_VIEW_TRANSITION);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const { calls, types } = await crossBreakpoint(page);
  expect(calls, "startViewTransition calls with motion allowed").toBe(2);
  expect(types, "transition types per call").toEqual([["hero-layout"], ["hero-layout"]]);
});
