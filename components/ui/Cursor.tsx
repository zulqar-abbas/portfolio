"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import "./cursor.css";

/** Any of these turns the cursor fully off (touch screens, styluses without hover, reduced motion). */
const OFF_QUERIES = ["(hover: none)", "(pointer: coarse)", "(prefers-reduced-motion: reduce)"] as const;

function subscribe(onChange: () => void): () => void {
  const lists = OFF_QUERIES.map((q) => window.matchMedia(q));
  for (const l of lists) l.addEventListener("change", onChange);
  return () => {
    for (const l of lists) l.removeEventListener("change", onChange);
  };
}
const enabledNow = () => !OFF_QUERIES.some((q) => window.matchMedia(q).matches);
const enabledOnServer = () => false;

/** Ring size at rest, over a plain link, and the padding around a snapped element (R2c spec, option C). */
const REST = 28;
const LINK = 40;
const PAD = 6;
/** Ring easing per frame (lerp) and the magnetic pull as a share of the pointer's offset from the button centre. */
const EASE = 0.2;
const PULL_X = 0.18;
const PULL_Y = 0.25;
/** Interactive elements without a `data-cursor` marker: the ring only grows over these. */
const PLAIN_LINK = "a[href], button, summary, label, [role='button']";

type Mode = "rest" | "link" | "snap";
interface Target {
  mode: Mode;
  /** The element the ring wraps (mode "snap" only). */
  el: HTMLElement | null;
}

const inside = (r: DOMRect, x: number, y: number) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;

/**
 * What the ring should do for the element under the pointer at (x, y). A `[data-cursor]` element is a snap
 * target. When the pointer is outside that element's own box, it is on a stretched link's `::after` overlay
 * (the home case cards): the ring then wraps the marked box under the pointer inside the same
 * `[data-cursor-area]` (the replay stage), or just grows if there is none. Unmarked links and controls grow it.
 */
function resolve(node: EventTarget | null, x: number, y: number): Target {
  if (!(node instanceof Element)) return { mode: "rest", el: null };
  const marked = node.closest<HTMLElement>("[data-cursor]");
  if (marked) {
    if (inside(marked.getBoundingClientRect(), x, y)) return { mode: "snap", el: marked };
    const area = marked.closest("[data-cursor-area]");
    const hit = area
      ? Array.from(area.querySelectorAll<HTMLElement>("[data-cursor]")).find((c) => inside(c.getBoundingClientRect(), x, y))
      : undefined;
    return hit ? { mode: "snap", el: hit } : { mode: "link", el: null };
  }
  return node.closest(PLAIN_LINK) ? { mode: "link", el: null } : { mode: "rest", el: null };
}

/** Above this height a box without its own radius is card-like (career rows): a pill's round ends would cut its text. */
const PILL_MAX_H = 56;

/**
 * The ring's radius around `el`: the element's own corner radius (999px pills, 20px stages); without one, a pill
 * for text-sized boxes (nav links, the footer address) and the 20px card radius for taller ones (career summaries).
 */
function radiusOf(el: HTMLElement): string {
  const r = getComputedStyle(el).borderTopLeftRadius;
  if (Number.parseFloat(r) > 0) return r;
  return el.getBoundingClientRect().height > PILL_MAX_H ? "20px" : "999px";
}

/**
 * The live cursor: a ring and a dot, both `position: fixed`, `aria-hidden`, `pointer-events: none` (styles in
 * `cursor.css`). Mounted only while {@link Cursor} says the device qualifies. On the first mouse/pen move it
 * shows both and adds `has-cur` to `<html>` (hides the native cursor, text fields keep the I-beam). The dot
 * follows the pointer exactly; the ring eases after it (lerp 0.2) in ONE requestAnimationFrame loop that idles
 * once the ring has settled and runs every frame only while snapped (it reads the target's rect each frame then,
 * so scrolling and the magnetic pull stay wrapped; a snapped element removed from the DOM sends the ring back to rest
 * and releases the magnet). Snapped: the ring takes the element's box + 6px and its radius,
 * fills 10% accent, and the dot fades (CSS). `data-cursor="magnet"` elements (the `.btn` pills) also lean towards
 * the pointer (18% / 25% of its offset from their centre, `transform` only) and ease back on leave. Inside a
 * `[data-cursor-inv]` band (the always-dark footer) both layers take that band's light accent. Leaving the
 * window hides everything and drops `has-cur`. Unmount (device stops qualifying) removes every listener, the
 * loop, the class and any magnetic transform. Touch pointer events are ignored on hybrid devices.
 */
function CursorLayer() {
  const ringRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;
    const root = document.documentElement;
    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let first = true;
    let visible = false;
    let target: Target = { mode: "rest", el: null };
    let radius = "999px";
    let magnet: HTMLElement | null = null;
    let raf = 0;

    const release = () => {
      magnet?.style.removeProperty("transform");
      magnet = null;
    };

    const apply = (next: Target) => {
      if (next.el !== target.el) {
        if (magnet && magnet !== next.el) release();
        if (next.el) radius = radiusOf(next.el);
      }
      target = next;
      if (next.el?.dataset.cursor === "magnet") magnet = next.el;
      const snapped = next.mode === "snap";
      ring.classList.toggle("snap", snapped);
      dot.classList.toggle("snap", snapped);
    };
    // Over an always-dark band (`data-cursor-inv`, the footer) the ring and dot switch to its light accent.
    const tone = (node: EventTarget | null) => {
      const inv = node instanceof Element && node.closest("[data-cursor-inv]") !== null;
      ring.classList.toggle("inv", inv);
      dot.classList.toggle("inv", inv);
    };

    const pull = () => {
      if (!magnet?.isConnected) return;
      const r = magnet.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      magnet.style.transform = `translate(${dx * PULL_X}px,${dy * PULL_Y}px)`;
    };

    const frame = () => {
      // The snapped element was removed while the pointer is still: its rect is all zeros, so go back to rest.
      if (target.el && !target.el.isConnected) {
        release();
        apply({ mode: "rest", el: null });
      }
      let cx = x;
      let cy = y;
      let w = REST;
      let h = REST;
      let rad = "999px";
      if (target.mode === "snap" && target.el) {
        const r = target.el.getBoundingClientRect();
        w = r.width + PAD * 2;
        h = r.height + PAD * 2;
        cx = r.left + r.width / 2;
        cy = r.top + r.height / 2;
        rad = radius;
      } else if (target.mode === "link") {
        w = LINK;
        h = LINK;
      }
      rx += (cx - rx) * EASE;
      ry += (cy - ry) * EASE;
      ring.style.width = `${w}px`;
      ring.style.height = `${h}px`;
      ring.style.borderRadius = rad;
      ring.style.transform = `translate3d(${rx - w / 2}px,${ry - h / 2}px,0)`;
      const settled = Math.abs(cx - rx) < 0.1 && Math.abs(cy - ry) < 0.1;
      raf = visible && (target.mode === "snap" || !settled) ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      if (raf === 0 && visible) raf = requestAnimationFrame(frame);
    };

    const hide = () => {
      visible = false;
      ring.classList.remove("on");
      dot.classList.remove("on");
      root.classList.remove("has-cur");
      release();
      apply({ mode: "rest", el: null });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = e.clientX;
      y = e.clientY;
      if (first || !visible) {
        rx = x;
        ry = y;
        first = false;
        visible = true;
        ring.classList.add("on");
        dot.classList.add("on");
        root.classList.add("has-cur");
      }
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      tone(e.target);
      apply(resolve(e.target, x, y));
      pull();
      kick();
    };
    // relatedTarget null: the pointer left the window (or the document).
    const onOut = (e: PointerEvent) => {
      if (e.relatedTarget === null) hide();
    };
    // Content moves under a still pointer on scroll: re-resolve what is under it.
    const onScroll = () => {
      if (!visible) return;
      const under = document.elementFromPoint(x, y);
      tone(under);
      apply(resolve(under, x, y));
      pull();
      kick();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("scroll", onScroll);
      root.classList.remove("has-cur");
      release();
    };
  }, []);

  return (
    <>
      <span className="cur-ring" ref={ringRef} aria-hidden="true" />
      <span className="cur-dot" ref={dotRef} aria-hidden="true" />
    </>
  );
}

/**
 * Sitewide "morphing outline" cursor (R2c, option C of the cursor prototype). Client component mounted once in
 * `app/layout.tsx`. Renders nothing on the server, without JS, and whenever `(hover: none)`,
 * `(pointer: coarse)` or `prefers-reduced-motion: reduce` matches (re-checked live): then the native cursor
 * stays, no `has-cur` class, no magnetic transforms. Otherwise mounts the ring and dot ({@link CursorLayer}).
 * Holds no copy and never takes focus or pointer events; keyboard focus rings are untouched.
 *
 * Snap targets are marked in the components, not listed here: `data-cursor="snap"` (header nav links, the
 * "Read the case study" link and replay stage, career summaries, the contract toggle, the footer email and copy
 * button), `data-cursor="magnet"` (snap + magnetic: every `Button`, i.e. `.btn`), `data-cursor-area` on a
 * linked case card, and `data-cursor-inv` on the footer. Consumers: `app/layout.tsx`; e2e `tests/e2e/cursor.spec.ts`.
 */
export function Cursor() {
  const enabled = useSyncExternalStore(subscribe, enabledNow, enabledOnServer);
  return enabled ? <CursorLayer /> : null;
}
