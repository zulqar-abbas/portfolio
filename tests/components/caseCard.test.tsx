import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CaseCard } from "@/components/work/CaseCard";
import { loadCaseStudies, type CaseStudy } from "@/lib/content/caseStudies";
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

  // Catches: the "Next case study" anchor (/#<slug>) landing nowhere because the card has no id.
  it("gives the card root id = slug", () => {
    const { container } = render(<CaseCard study={study({ slug: "jebmap" })} />);
    expect(container.querySelector("#jebmap")).not.toBeNull();
  });

  // Catches: illustrations passed off as real data (ads and studio visuals lose their "Illustration" label).
  it.each(["ads-anim", "studio-anim"] as const)("%s fallback is labelled as an illustration", (visual) => {
    render(<CaseCard study={study({ visual })} />);
    expect(screen.getByText(site.visuals[visual].label)).toBeInTheDocument();
  });

  // Catches: made-up sample rows shown without the "Sample data" label.
  it("jebmap fallback is labelled as sample data and shows its rows", () => {
    render(<CaseCard study={loaded("jebmap")} />);
    expect(screen.getByText(site.visuals["jebmap-anim"].label)).toBeInTheDocument();
    expect(screen.getByText(site.visuals["jebmap-anim"].rows[0].title)).toBeInTheDocument();
  });

  // Catches: the engine startup check shown as a real log (chip loses its "illustration" title), or an image without alt text.
  it("engine fallback shows the screenshot with alt text and the illustration chip", () => {
    render(<CaseCard study={loaded("engine")} />);
    const v = site.visuals["engine-anim"];
    expect(screen.getByText(v.chipTitle)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: v.imageAlt })).toHaveAttribute("src", "/images/wow-webinar.jpg");
  });

  // Catches: ok/bad meaning conveyed only by a glyph hidden from screen readers.
  it("engine chip lines expose ok/bad meaning as text, not only glyphs", () => {
    render(<CaseCard study={loaded("engine")} />);
    expect(screen.getAllByText(site.labels.work.visualOk).length).toBeGreaterThan(0);
    expect(screen.getAllByText(site.labels.work.visualBad).length).toBeGreaterThan(0);
  });
});
