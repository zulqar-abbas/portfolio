import { expect, test } from "@playwright/test";

declare global {
  interface Window {
    /** Calls to the stubbed `document.startViewTransition` (STUB_VIEW_TRANSITION below). */
    __vtCalls: number;
    /** Transition types passed to each stubbed call, in order (empty for the callback form). */
    __vtTypes: string[][];
    /** The hero boxes just before the real transition's update, by snapshot name (pauseHeroTransition below). */
    __vtOldBoxes: Record<string, { x: number; y: number; w: number; h: number } | null>;
    /** Set once pauseHeroTransition has paused the view-transition animations at t=0. */
    __vtPaused: boolean;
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
  // Wait for HeroLayoutSwitch's listener: a resize before hydration is applied by its mount re-sync without animating,
  // which made this test count one transition instead of two on the slower CI runner.
  await page.locator("html[data-hero-switch='ready']").waitFor({ state: "attached" });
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

/** A box in viewport pixels. */
type Box = { x: number; y: number; w: number; h: number };

/**
 * Loads `/` at `from` px wide, wraps the real `document.startViewTransition` so it records the hero boxes just before
 * the update (the state the old snapshots capture) and pauses every view-transition animation at t=0 once the pseudo
 * tree exists, then resizes to `to` px to start the hero layout transition and waits until it is paused.
 */
async function pauseHeroTransition(page: import("@playwright/test").Page, from: number, to: number) {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: from, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("load");
  // Same hydration race as crossBreakpoint: a resize before HeroLayoutSwitch attaches its listener is applied by the
  // mount re-sync without a transition, so __vtPaused never turns true and the wait below times out (seen on CI).
  await page.locator("html[data-hero-switch='ready']").waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const box = (sel: string): Box | null => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
    };
    const real = document.startViewTransition.bind(document);
    document.startViewTransition = ((arg?: Parameters<Document["startViewTransition"]>[0]) => {
      window.__vtOldBoxes = { "hero-portrait": box(".portrait .box"), "hero-text": box(".htext"), "hero-nums": box(".hero .nums") };
      const t = real(arg);
      void t.ready.then(() => {
        for (const a of document.getAnimations()) {
          if (a.effect instanceof KeyframeEffect && a.effect.pseudoElement?.startsWith("::view-transition")) {
            a.pause();
            a.currentTime = 0;
          }
        }
        window.__vtPaused = true;
      });
      return t;
    }) as Document["startViewTransition"];
  });
  await page.setViewportSize({ width: to, height: 900 });
  await page.waitForFunction(() => window.__vtPaused === true);
}

/**
 * Seeks the paused view transition to `ms` and returns, per named hero snapshot, its drawn box and computed opacity,
 * plus the boxes of the next section's head ("Selected work" h2 and intro) in the live new page. The portrait
 * snapshot fills its group (`object-fit: contain`, same aspect); text and numbers are drawn unscaled from the group's
 * top-left and clipped to it, so their box is the group clipped to the captured element's size.
 */
async function heroTransitionFrame(page: import("@playwright/test").Page, ms: number) {
  return page.evaluate((t) => {
    for (const a of document.getAnimations()) {
      if (a.effect instanceof KeyframeEffect && a.effect.pseudoElement?.startsWith("::view-transition")) a.currentTime = t;
    }
    const html = document.documentElement;
    const box = (sel: string): Box => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      if (!r) throw new Error(`${sel} not rendered`);
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    };
    const live: Record<string, Box> = { "hero-portrait": box(".portrait .box"), "hero-text": box(".htext"), "hero-nums": box(".hero .nums") };
    const snaps: { id: string; name: string; opacity: number; box: Box }[] = [];
    for (const name of ["hero-portrait", "hero-text", "hero-nums"]) {
      const g = getComputedStyle(html, `::view-transition-group(${name})`);
      const m = new DOMMatrixReadOnly(g.transform === "none" ? undefined : g.transform);
      const group = { x: m.e, y: m.f, w: parseFloat(g.width), h: parseFloat(g.height) };
      for (const kind of ["old", "new"] as const) {
        const natural = name === "hero-portrait" ? group : kind === "old" ? window.__vtOldBoxes?.[name] ?? group : live[name];
        snaps.push({
          id: `${kind}(${name})`,
          name,
          opacity: parseFloat(getComputedStyle(html, `::view-transition-${kind}(${name})`).opacity),
          box: { x: group.x, y: group.y, w: Math.min(group.w, natural.w), h: Math.min(group.h, natural.h) },
        });
      }
    }
    return { snaps, heads: [{ id: "Selected work h2", box: box("#work .shead h2") }, { id: "Selected work intro", box: box("#work .shead p") }] };
  }, ms);
}

/** Overlap of two boxes as "WxH" when it exceeds 1px on both axes, else null. */
function overlap(a: Box, b: Box): string | null {
  const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return dx > 1 && dy > 1 ? `${dx.toFixed(0)}x${dy.toFixed(0)}` : null;
}

// Catches: the portrait popping at the start of the layout transition. The old portrait snapshot is hidden and only the
// new one is shown, riding the hero-portrait group; if the name sits on a box whose shape differs between layouts (e.g.
// the desktop cell, a wide column), the group starts at that box and the new snapshot appears shrunk and shifted on
// frame one instead of exactly where the portrait was. Also catches the double panel coming back: the old portrait
// snapshot must stay invisible (opacity 0) while the new one is shown.
test("the portrait transition starts exactly on the old portrait box with one portrait (no pop)", async ({ page }) => {
  // Wide to narrow: the old desktop cell (a wide column) differs from the box, so naming the cell would start the group
  // off the portrait. (Narrow to wide cannot show it this way: on phones the cell and the box are the same rect.)
  await pauseHeroTransition(page, 1280, 760);
  const m = await page.evaluate(() => {
    const html = document.documentElement;
    const cs = getComputedStyle(html, "::view-transition-group(hero-portrait)");
    const t = new DOMMatrixReadOnly(cs.transform === "none" ? undefined : cs.transform);
    return {
      old: window.__vtOldBoxes?.["hero-portrait"] ?? null,
      group: { x: t.e, y: t.f, w: parseFloat(cs.width), h: parseFloat(cs.height) },
      oldOpacity: parseFloat(getComputedStyle(html, "::view-transition-old(hero-portrait)").opacity),
      newOpacity: parseFloat(getComputedStyle(html, "::view-transition-new(hero-portrait)").opacity),
    };
  });
  if (!m.old) throw new Error("portrait box not found when the transition started");
  for (const k of ["x", "y", "w", "h"] as const) {
    expect(Math.abs(m.group[k] - m.old[k]), `group ${k} ${m.group[k]} vs old box ${m.old[k]}`).toBeLessThanOrEqual(2);
  }
  expect(m.oldOpacity, "old portrait snapshot opacity (a visible one is a double panel)").toBe(0);
  expect(m.newOpacity, "new portrait snapshot opacity").toBe(1);
});

// Catches: the numbers row (or the hero text) crossing the next section during the layout transition. A travelling
// snapshot of the old phone layout slides over the "Selected work" head, which already sits at its new desktop place in
// the live page, and over the gliding portrait. Narrow to wide is the direction where the old snapshots start below
// the new section head.
test("no hero snapshot crosses another or the next section mid-flight (narrow to wide)", async ({ page }) => {
  await pauseHeroTransition(page, 760, 1280);
  for (const ms of [0, 100, 200, 350, 500, 700]) {
    const { snaps, heads } = await heroTransitionFrame(page, ms);
    const visible = snaps.filter((s) => s.opacity > 0.05);
    const clashes: string[] = [];
    visible.forEach((a, i) => {
      for (const b of visible.slice(i + 1)) {
        const o = b.name === a.name ? null : overlap(a.box, b.box);
        if (o) clashes.push(`${a.id} x ${b.id} ${o}`);
      }
      for (const h of heads) {
        const o = overlap(a.box, h.box);
        if (o) clashes.push(`${a.id} x ${h.id} ${o}`);
      }
    });
    expect(clashes, `overlaps at ${ms}ms`).toEqual([]);
  }
});
