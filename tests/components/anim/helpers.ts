import { vi } from "vitest";

/**
 * Test doubles for the replay animations (`components/work/anim/*`). jsdom has neither `matchMedia`
 * nor `IntersectionObserver`, so each test stubs them with `vi.stubGlobal`; call `vi.unstubAllGlobals()`
 * in `afterEach`. Shared by every `tests/components/anim/*.test.tsx` (A1 to A4).
 */

/** Stubs `window.matchMedia` so `(prefers-reduced-motion: reduce)` matches when `reduce` is true. */
export function mockReducedMotion(reduce: boolean): void {
  vi.stubGlobal(
    "matchMedia",
    (query: string): MediaQueryList =>
      ({
        matches: reduce && query.includes("prefers-reduced-motion: reduce"),
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      }) satisfies MediaQueryList,
  );
}

/** Handle returned by `mockIntersection`: `report(visible)` fires every live observer's callback. */
export interface IntersectionHandle {
  report: (visible: boolean) => void;
}

/**
 * Stubs `IntersectionObserver`. With `initiallyVisible`, `observe()` reports the target as fully
 * visible straight away (what a browser does for an on-screen element). `report()` lets a test move
 * the element in or out of view later; wrap it in `act()`.
 */
export function mockIntersection(initiallyVisible: boolean): IntersectionHandle {
  const live = new Set<{ fire: (visible: boolean) => void }>();
  class FakeObserver {
    private readonly targets: Element[] = [];
    private readonly entry: { fire: (visible: boolean) => void };
    constructor(private readonly callback: IntersectionObserverCallback) {
      this.entry = { fire: (visible) => this.fire(visible) };
      live.add(this.entry);
    }
    private fire(visible: boolean): void {
      const entries = this.targets.map(
        (target) =>
          ({
            target,
            isIntersecting: visible,
            intersectionRatio: visible ? 1 : 0,
          }) as IntersectionObserverEntry, // only the fields the hook reads are needed
      );
      // The real callback receives the observer itself; the hook never uses it.
      this.callback(entries, this as unknown as IntersectionObserver);
    }
    observe(target: Element): void {
      this.targets.push(target);
      if (initiallyVisible) this.fire(true);
    }
    unobserve(): void {}
    disconnect(): void {
      live.delete(this.entry);
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  return { report: (visible) => live.forEach((o) => o.fire(visible)) };
}
