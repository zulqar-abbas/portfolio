import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StackBand } from "@/components/home/StackBand";
import { site } from "@/lib/site/data";

function serverDom(): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<StackBand />);
  return root;
}

describe("Stack band (server HTML)", () => {
  // Catches: the "bold = what I use most" key lying, with a starred item rendered plain (or a plain item
  // bolded), or the bold carried by CSS only so it vanishes for screen readers and text-only readers.
  it("wraps exactly the main items in <strong> and renders every item once, grouped under its heading", () => {
    const root = serverDom();
    const groups = Array.from(root.querySelectorAll("section li")).length;
    expect(groups).toBe(site.stack.reduce((n, g) => n + g.items.length, 0));
    const bold = Array.from(root.querySelectorAll("li strong")).map((el) => el.textContent);
    expect(bold).toEqual(site.stack.flatMap((g) => g.items.filter((i) => i.main).map((i) => i.name)));
    for (const group of site.stack) {
      const heading = Array.from(root.querySelectorAll("h3")).find((h) => h.textContent === group.group);
      expect(heading, `heading ${group.group}`).toBeDefined();
      const list = heading?.parentElement?.querySelector("ul");
      expect(Array.from(list?.querySelectorAll("li") ?? []).map((li) => li.textContent)).toEqual(
        group.items.map((i) => i.name),
      );
    }
  });

  // Catches: the section losing its approved heading or key line (they must come from the sections data).
  it("renders the Stack heading and the bold-key line from data", () => {
    const root = serverDom();
    expect(root.querySelector("h2")?.textContent).toBe(site.sections.stack.heading);
    expect(root.textContent).toContain(site.sections.stack.intro);
  });
});
