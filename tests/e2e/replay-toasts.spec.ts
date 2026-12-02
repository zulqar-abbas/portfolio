import { expect, test, type Page } from "@playwright/test";

/**
 * Replay toasts vs their scenes (ruling R47): each replay's finishing toast or pill must sit in a free strip (a top
 * bar or an empty column strip), never over scene content. Checked on the home cards at 1300 and 390 and on each
 * case page figure at 1300, in the reduced-motion final frame and in a live frame after the toast appears.
 * "Scene content" is every visible leaf element (text rows, form fields, chart bars, icons, messages, absolutely
 * positioned ones included) plus the text of non-leaf elements, clipped to the replay stage.
 */

const REPLAYS = [
  { slug: "engine", toast: ".eg-toast" },
  { slug: "ads", toast: ".ad-tag[data-ok]" },
  { slug: "jebmap", toast: ".jm-toast" },
  { slug: "studio", toast: ".st-toast" },
] as const;

type Box = { x: number; y: number; width: number; height: number };
type Shot = { toast: Box; content: { what: string; box: Box }[] } | null;

/**
 * One synchronous geometry snapshot of the scene inside `scope`. Null while the toast is not fully shown (absent,
 * hidden, or still fading in), so callers can wait for it.
 */
function snapshot(page: Page, scope: string, toastSel: string): Promise<Shot> {
  return page.evaluate(
    ([sc, ts]) => {
      const root = document.querySelector(`${sc} .rs`);
      const toast = root?.querySelector(ts);
      if (!root || !toast) return null;
      const opacity = (el: Element) => {
        let o = 1;
        for (let n: Element | null = el; n && n !== root.parentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
        return o;
      };
      if (opacity(toast) < 0.99 || getComputedStyle(toast).visibility === "hidden") return null;
      const stage = root.getBoundingClientRect();
      const clip = (r: DOMRect): Box | null => {
        const x = Math.max(r.left, stage.left);
        const y = Math.max(r.top, stage.top);
        const w = Math.min(r.right, stage.right) - x;
        const h = Math.min(r.bottom, stage.bottom) - y;
        return w > 0.5 && h > 0.5 ? { x, y, width: w, height: h } : null;
      };
      const cls = (el: Element | null) => (el ? String(el.className).trim().split(/\s+/)[0] ?? "" : "");
      const name = (el: Element) =>
        `${el.tagName.toLowerCase()}.${cls(el) || `(in .${cls(el.parentElement)})`} "${(el.textContent ?? "").trim().slice(0, 24)}"`;
      const content: { what: string; box: Box }[] = [];
      for (const el of Array.from(root.querySelectorAll("*"))) {
        if (el === toast || toast.contains(el)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || opacity(el) < 0.05) continue;
        if (el.children.length === 0) {
          const box = clip(el.getBoundingClientRect());
          if (box) content.push({ what: name(el), box });
          continue;
        }
        // Containers (the toast's own header or bar included) count only through their direct text.
        for (const node of Array.from(el.childNodes)) {
          if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const box = clip(range.getBoundingClientRect());
          if (box) content.push({ what: `text of ${name(el)}`, box });
        }
      }
      const t = toast.getBoundingClientRect();
      return { toast: { x: t.x, y: t.y, width: t.width, height: t.height }, content };
    },
    [scope, toastSel] as const,
  );
}

const overlap = (a: Box, b: Box) => {
  const dx = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const dy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return dx > 0.5 && dy > 0.5;
};

/** Polls `snapshot` until `done(shot)` or ~20 s pass (longer than every replay loop). */
async function waitFor(page: Page, scope: string, toastSel: string, done: (s: Shot) => boolean): Promise<Shot> {
  let shot = await snapshot(page, scope, toastSel);
  for (let tries = 0; !done(shot) && tries < 400; tries += 1) {
    await page.waitForTimeout(50);
    shot = await snapshot(page, scope, toastSel);
  }
  return shot;
}

for (const { slug, toast } of REPLAYS) {
  // Catches: a replay toast covering scene content.
  test(`the ${slug} replay toast covers no scene content (final and live frames)`, async ({ page }) => {
    test.setTimeout(180_000); // up to six live runs of 9-13 s each
    const where = [
      { path: "/", scope: `#${slug}`, width: 1300 },
      { path: "/", scope: `#${slug}`, width: 390 },
      { path: `/work/${slug}/`, scope: ".cs-fig", width: 1300 },
    ];
    const clashes: string[] = [];
    for (const motion of ["reduce", "no-preference"] as const) {
      await page.emulateMedia({ reducedMotion: motion });
      for (const { path, scope, width } of where) {
        const label = `${motion}, ${width}, ${path}`;
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await page.locator(`${scope} .rs`).scrollIntoViewIfNeeded();
        let shot: Shot;
        if (motion === "reduce") {
          shot = await waitFor(page, scope, toast, (s) => s !== null);
        } else {
          // The server-rendered final frame shows the toast before the run starts: wait for the run to clear it,
          // then for the live toast, then let its entrance finish.
          const cleared = await waitFor(page, scope, toast, (s) => s === null);
          if (cleared !== null) throw new Error(`${slug} run never started (${label})`);
          await waitFor(page, scope, toast, (s) => s !== null);
          await page.waitForTimeout(600);
          shot = await snapshot(page, scope, toast);
        }
        if (shot === null) throw new Error(`no ${slug} toast seen (${label})`);
        for (const c of shot.content) {
          if (overlap(shot.toast, c.box)) clashes.push(`${c.what} (${label})`);
        }
      }
    }
    expect(clashes, `${slug} toast overlaps`).toEqual([]);
  });
}
