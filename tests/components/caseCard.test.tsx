import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CaseCard } from "@/components/work/CaseCard";
import { loadCaseStudies, type CaseStudy } from "@/lib/content/caseStudies";
import { adsReplay, engineReplay, jebmapReplay, studioReplay } from "@/lib/site/animations";
import { site } from "@/lib/site/data";

function study(overrides: Partial<CaseStudy>): CaseStudy {
  const base: CaseStudy = {
    slug: "sample",
    title: "Sample title",
    kicker: "Sample kicker",
    stack: ["TypeScript"],
    summary: "Sample summary.",
    problem: "Sample problem.",
    outcome: "Sample outcome.",
    tldr: [],
    order: 1,
    hasPage: false,
    published: true,
    visual: "ads-anim",
    draft: false,
    file: "sample.mdx",
  };
  return { ...base, ...overrides };
}

function loaded(slug: string): CaseStudy {
  const found = loadCaseStudies().find((s) => s.slug === slug);
  if (found === undefined) throw new Error(`case study ${slug} missing from content/work`);
  return found;
}

describe("CaseCard", () => {
  // Catches: a dead "Read the case study" link on a card whose study has no page (404 on click).
  it("renders no link for a study without a page", () => {
    const { container } = render(<CaseCard study={study({ hasPage: false })} />);
    expect(container.querySelector("a")).toBeNull();
    expect(screen.queryByText(site.labels.work.readCaseStudy)).toBeNull();
  });

  // Catches: a study with a page that is unreachable from the home page, or linked without the trailing slash.
  it("links a study with a page to /work/<slug>/", () => {
    render(<CaseCard study={study({ hasPage: true, slug: "engine" })} />);
    expect(screen.getByRole("link", { name: site.labels.work.readCaseStudy })).toHaveAttribute("href", "/work/engine/");
  });

  // Catches: the four identical "Read the case study" links being indistinguishable in a screen reader's link
  // list (no description), or described by another card's heading.
  it.each(["engine", "ads", "jebmap", "studio"])("the %s link is described by its own card heading", (slug) => {
    const study = loaded(slug);
    render(<CaseCard study={study} />);
    const link = screen.getByRole("link", { name: site.labels.work.readCaseStudy });
    expect(link).toHaveAccessibleDescription(study.title);
    expect(link.getAttribute("aria-describedby")).toBe(`${slug}-title`);
  });

  // Catches: a card linking to the wrong case study, or a second link added for the replay stage (a duplicate tab
  // stop per card for keyboard users); the whole card must click through via its one "Read the case study" link.
  it.each(["engine", "ads", "jebmap", "studio"])("the %s card has exactly one tab stop, linking to its case study", (slug) => {
    const { container } = render(<CaseCard study={loaded(slug)} />);
    const tabbable = container.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).toHaveAttribute("href", `/work/${slug}/`);
  });

  // Catches: the lighter card (R37) regressing to the heavy one, with the summary and problem paragraph back
  // above the result line instead of kicker, title and one result line only.
  it("shows kicker, title and the outcome as the only copy, without summary or problem", () => {
    const { container } = render(<CaseCard study={study({ kicker: "K", title: "T", outcome: "Out." })} />);
    expect(screen.getByText("K")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "T" })).toBeInTheDocument();
    expect(screen.getByText("Out.")).toHaveClass("result");
    expect(screen.queryByText(/Sample summary/)).toBeNull();
    expect(screen.queryByText(/Sample problem/)).toBeNull();
    expect(container.querySelectorAll(".wk-txt p")).toHaveLength(1);
  });

  // Catches: the "Next case study" anchor (/#<slug>) landing nowhere because the card has no id.
  it("gives the card root id = slug", () => {
    const { container } = render(<CaseCard study={study({ slug: "jebmap" })} />);
    expect(container.querySelector("#jebmap")).not.toBeNull();
  });

  // Catches: the studio replay reaching screen readers as moving fragments (or nothing) instead of one
  // stable description from data.
  it("studio card shows the replay as one labelled image", () => {
    render(<CaseCard study={loaded("studio")} />);
    expect(screen.getByRole("img", { name: studioReplay.ariaLabel })).toBeInTheDocument();
  });

  // Catches: the engine replay reaching screen readers as moving fragments (or nothing) instead of one
  // stable description from data.
  it("engine card shows the replay as one labelled image", () => {
    render(<CaseCard study={loaded("engine")} />);
    expect(screen.getByRole("img", { name: engineReplay.ariaLabel })).toBeInTheDocument();
  });

  // Catches: the jebmap replay reaching screen readers as moving fragments (or nothing) instead of one
  // stable description from data.
  it("jebmap card shows the replay as one labelled image", () => {
    render(<CaseCard study={loaded("jebmap")} />);
    expect(screen.getByRole("img", { name: jebmapReplay.ariaLabel })).toBeInTheDocument();
  });

  // Catches: the ads replay reaching screen readers as moving fragments (or nothing) instead of one
  // stable description from data.
  it("ads card shows the replay as one labelled image", () => {
    render(<CaseCard study={loaded("ads")} />);
    expect(screen.getByRole("img", { name: adsReplay.ariaLabel })).toBeInTheDocument();
  });
});
