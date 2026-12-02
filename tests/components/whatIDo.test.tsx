import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { WhatIDo } from "@/components/home/WhatIDo";
import { site } from "@/lib/site/data";

/** Parses the server-rendered markup (no hydration, no JS) into a detached container. */
function serverDom(): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<WhatIDo />);
  return root;
}

/** True when `el` or an ancestor is removed from the accessibility tree by markup. */
function hiddenFromScreenReaders(el: Element): boolean {
  return el.closest('[aria-hidden="true"], [hidden]') !== null;
}

describe("What I do (server HTML)", () => {
  // Catches: chip hints unreachable without a mouse or without JS (hint missing from the HTML, chip not
  // focusable, or the hint not tied to its chip with aria-describedby, or hidden from screen readers).
  it("renders every chip hint as text, tied to a focusable chip via aria-describedby", () => {
    const root = serverDom();
    const { chips } = site.whatIDo.products;
    const focusable = Array.from(root.querySelectorAll<HTMLElement>("a[href], button"));
    for (const chip of chips) {
      const el = focusable.find((f) => f.textContent?.trim() === chip.name);
      expect(el, `focusable chip "${chip.name}"`).toBeDefined();
      const describedBy = el?.getAttribute("aria-describedby") ?? "";
      expect(describedBy, `aria-describedby on "${chip.name}"`).not.toBe("");
      const hint = root.querySelector(`[id="${describedBy}"]`);
      expect(hint?.textContent?.trim(), `hint for "${chip.name}"`).toBe(chip.hint);
      expect(hint !== null && hiddenFromScreenReaders(hint), `hint for "${chip.name}" hidden from AT`).toBe(false);
    }
  });

  // Catches: the setup panel losing its column alignment (paths not padded to one width) or being hidden from
  // screen readers instead of read as text (R1 §1: the panel's six lines, exactly).
  it("renders the setup panel as readable preformatted text with the six aligned lines", () => {
    const root = serverDom();
    const pre = root.querySelector("pre");
    expect(pre).not.toBeNull();
    expect(pre !== null && hiddenFromScreenReaders(pre)).toBe(false);
    expect(pre?.textContent).toBe(
      [
        "# your repo, set up",
        "CLAUDE.md   rules for this codebase",
        "skills/     review · plan · ship",
        "hooks/      guard · format",
        "agents/     verifier",
        "✓ team workshop · 60 min, every role",
      ].join("\n"),
    );
  });
});
