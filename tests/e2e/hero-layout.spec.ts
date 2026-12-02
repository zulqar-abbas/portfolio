import { expect, test } from "@playwright/test";

/**
 * Hero layout (R2d, prototype v8). Desktop: the portrait takes the hero text block's exact height, so the top of the
 * hair (the trimmed image's top edge) is level with the h1 top and the panel's bottom with the "Get in touch" button's
 * bottom.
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
