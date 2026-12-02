"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const SCROLLED_PX = 8;

function subscribe(onChange: () => void): () => void {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const scrolled = () => window.scrollY > SCROLLED_PX;
const serverScrolled = () => false;

/**
 * Client island for the site header (R2): renders the `<header class="hdr">` element and adds the `on`
 * class (the bottom hairline, see `chrome.css`) once the page has scrolled more than 8px. The server
 * snapshot is `false`, so the static HTML ships without the hairline and nothing shifts on hydration;
 * `children` stay server-rendered. Only behaviour here, no copy. The one client component R2 adds.
 * Consumer: `components/home/Header.tsx`.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const on = useSyncExternalStore(subscribe, scrolled, serverScrolled);
  return <header className={on ? "hdr on" : "hdr"}>{children}</header>;
}
