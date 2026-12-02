import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { Cursor } from "@/components/ui/Cursor";

/** Frames queued by the stubbed requestAnimationFrame; `flush` runs them (the loop re-queues itself). */
let queue: FrameRequestCallback[] = [];
const flush = (n: number) => {
  for (let i = 0; i < n; i++) {
    const cbs = queue;
    queue = [];
    for (const cb of cbs) cb(0);
  }
};

beforeEach(() => {
  queue = [];
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => queue.push(cb));
  vi.stubGlobal("cancelAnimationFrame", () => {});
  // A hover-capable fine pointer: none of the "cursor off" queries match.
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("Cursor", () => {
  // Catches: the ring collapsing to the top-left corner (rect of a detached element is all zeros) and spinning
  // forever when the element it is snapped to is removed while the pointer is still.
  it("returns the ring to rest at the pointer when its snapped element is removed", () => {
    const btn = document.createElement("a");
    btn.setAttribute("data-cursor", "snap");
    btn.href = "/x";
    document.body.append(btn);
    btn.getBoundingClientRect = () => new DOMRect(300, 200, 100, 40);
    const { container } = render(<Cursor />);
    const ring = container.querySelector<HTMLElement>(".cur-ring");
    if (!ring) throw new Error("ring not rendered");

    act(() => {
      btn.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 350, clientY: 220 }));
    });
    act(() => flush(40));
    expect(ring.classList.contains("snap")).toBe(true);
    expect(ring.style.width).toBe("112px");

    // Remove it; a detached element reports a zero rect.
    btn.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
    btn.remove();
    act(() => flush(60));

    expect(ring.classList.contains("snap")).toBe(false);
    expect(ring.style.width).toBe("28px");
    // Centred on the still pointer (350,220), not on the (0,0) corner.
    expect(ring.style.transform).toBe("translate3d(336px,206px,0)");
    expect(queue).toHaveLength(0);
  });
});
