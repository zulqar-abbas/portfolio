"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Hero portrait figure with a subtle cursor parallax (R2b prototype v4). Renders `<figure class="portrait">` around
 * its children (the server-rendered `.panel` and `.person` layers, each carrying `data-d` = depth in px). After mount,
 * only when `(hover:hover)` matches and `prefers-reduced-motion` is not `reduce` (both re-checked live), it listens
 * for pointer moves over the closest `.hero` section and eases the layers toward the pointer (factor 0.07) in ONE
 * requestAnimationFrame loop, writing `transform` inline. Otherwise (touch, reduced motion, SSR, no JS) the portrait
 * stays static. The loop and listeners are removed on unmount or when the media conditions stop matching.
 *
 * Rise-in (R2d): the figure renders with `pre` (server HTML too, so hydration matches); once a quarter of it is in view
 * (IntersectionObserver, observed from the next frame so the start position paints first) `pre` is dropped and the
 * cutout eases up from 14% low. hero.css only applies the offset under `html.js` and never under reduced motion, so
 * without JS or with motion off the class is inert. No render-time clock or randomness. Consumer: components/home/Hero.tsx.
 */
export function PortraitParallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [pre, setPre] = useState(true);

  useEffect(() => {
    const fig = ref.current;
    if (!fig) return;
    if (typeof IntersectionObserver === "undefined") {
      setPre(false);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPre(false);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    const raf = requestAnimationFrame(() => io.observe(fig));
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const fig = ref.current;
    const host = fig?.closest<HTMLElement>(".hero");
    if (!fig || !host) return;
    const hover = matchMedia("(hover:hover)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const layers = Array.from(fig.querySelectorAll<HTMLElement>("[data-d]"));
    let stop: (() => void) | null = null;

    const start = () => {
      let mx = 0;
      let my = 0;
      let cx = 0;
      let cy = 0;
      let raf = 0;
      const onMove = (e: PointerEvent) => {
        const b = host.getBoundingClientRect();
        mx = (e.clientX - b.left) / b.width - 0.5;
        my = (e.clientY - b.top) / b.height - 0.5;
      };
      const onLeave = () => {
        mx = 0;
        my = 0;
      };
      const loop = () => {
        cx += (mx - cx) * 0.07;
        cy += (my - cy) * 0.07;
        for (const l of layers) {
          const d = Number(l.dataset.d);
          l.style.transform = `translate(${cx * d}px,${cy * d * 0.6}px)`;
        }
        raf = requestAnimationFrame(loop);
      };
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(raf);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        for (const l of layers) l.style.removeProperty("transform");
      };
    };

    const sync = () => {
      const should = hover.matches && !calm.matches;
      if (should && !stop) stop = start();
      else if (!should && stop) {
        stop();
        stop = null;
      }
    };
    sync();
    hover.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      hover.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  return (
    <figure className={pre ? "portrait pre" : "portrait"} ref={ref}>
      {children}
    </figure>
  );
}
