import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { site } from "@/lib/site/data";
import type { YearMonth } from "@/lib/site/schema";
import { CareerProvider } from "@/components/career/CareerProvider";
import { CareerSection } from "@/components/career/CareerSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { ContractSection } from "@/components/contract/ContractSection";

const NOW: YearMonth = "2026-12";

function roleById(id: string) {
  const role = site.roles.find((r) => r.id === id);
  if (role === undefined) throw new Error(`fixture role ${id} missing from site data`);
  return role;
}

function renderCareerAndSkills() {
  return render(
    <CareerProvider defaultRoleId={site.career.defaultRoleId}>
      <CareerSection site={site} now={NOW} />
      <SkillsSection site={site} />
    </CareerProvider>,
  );
}

/** Role rows in a container, keyed by role id (rows carry `data-role-id`). */
function rowsById(container: HTMLElement): Map<string, HTMLElement> {
  const rows = Array.from(container.querySelectorAll<HTMLElement>("[data-role-id]"));
  return new Map(rows.map((row) => [row.dataset.roleId ?? "", row]));
}

describe("career graph, skills and contract", () => {
  // Catches: an empty detail card on first load and without JS.
  it("initial render shows WOW AI's walked-into and left-behind text", () => {
    renderCareerAndSkills();
    const wow = roleById("wow");
    expect(screen.getByText(wow.walkedInto)).toBeInTheDocument();
    expect(screen.getByText(wow.leftBehind)).toBeInTheDocument();
  });

  // Catches: role selection not updating the card.
  it("clicking the Autolabs bar shows Autolabs' left-behind text", () => {
    renderCareerAndSkills();
    const autolabs = roleById("autolabs");
    expect(screen.queryByText(autolabs.leftBehind)).not.toBeInTheDocument();
    const row = rowsById(screen.getByTestId("career-graph")).get("autolabs");
    if (row === undefined) throw new Error("Autolabs row missing from the graph");
    fireEvent.click(row);
    expect(screen.getByText(autolabs.leftBehind)).toBeInTheDocument();
    expect(row).toHaveAttribute("aria-pressed", "true");
  });

  // Catches: highlighting the wrong roles.
  it("selecting BullMQ · Redis dims every role except WOW AI and Dubizzle, shows its receipt, and toggles off", () => {
    renderCareerAndSkills();
    const skill = site.skillGroups.flatMap((g) => g.skills).find((s) => s.name === "BullMQ · Redis");
    if (skill === undefined) throw new Error("fixture skill missing from site data");
    const chip = screen.getByRole("button", { name: new RegExp(`^${skill.name}`) });

    fireEvent.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(skill.receipt)).toBeInTheDocument();
    for (const testId of ["career-graph", "career-list"]) {
      const rows = rowsById(screen.getByTestId(testId));
      expect(rows.size).toBe(site.roles.length);
      const lit = [...rows].filter(([, row]) => row.dataset.dim !== "true").map(([id]) => id);
      expect(lit.sort()).toEqual(["dubizzle", "wow"]);
    }

    fireEvent.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByText(skill.receipt)).not.toBeInTheDocument();
    const dimmed = [...rowsById(screen.getByTestId("career-graph")).values()].filter((r) => r.dataset.dim === "true");
    expect(dimmed).toHaveLength(0);
  });

  // Catches: screen readers announcing a bare number on skill chips ("BullMQ · Redis 2") with no unit.
  it("gives each skill chip an accessible name with its role count and unit", () => {
    renderCareerAndSkills();
    const { countOne, countMany } = site.labels.skills;
    for (const skill of site.skillGroups.flatMap((g) => g.skills)) {
      const unit = skill.roles.length === 1 ? countOne : countMany;
      expect(screen.getByRole("button", { name: `${skill.name} ${skill.roles.length} ${unit}` })).toBeInTheDocument();
    }
  });

  // Catches: contract unreadable to non-technical readers or without JS.
  it("renders the contract as plain-words list items in server HTML and toggles to the code view", () => {
    const html = renderToStaticMarkup(<ContractSection site={site} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const items = Array.from(doc.querySelectorAll("li")).map((li) => li.textContent);
    const allLines = [...site.contract.needs, ...site.contract.gives, ...site.contract.promises];
    expect(items).toEqual(expect.arrayContaining(allLines));
    expect(doc.querySelector(`[aria-label="${site.labels.contract.codeAria}"]`)).toBeNull();

    render(<ContractSection site={site} />);
    fireEvent.click(screen.getByRole("button", { name: site.labels.contract.toggleContract }));
    const code = screen.getByRole("img", { name: site.labels.contract.codeAria });
    expect(code).toHaveTextContent(site.labels.contract.interfaceName);
    expect(code).toHaveTextContent(site.contract.promises[0]);
    expect(screen.getByRole("button", { name: site.labels.contract.toggleContract })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  // Catches: the approved default (contract code view after hydration) regressing to plain words, or the
  // swap breaking the toggle back to plain words.
  it("shows the code view first once mounted and can switch back to plain words", () => {
    render(<ContractSection site={site} />);
    expect(screen.getByRole("img", { name: site.labels.contract.codeAria })).toHaveTextContent(site.contract.promises[3]);
    expect(screen.getByRole("button", { name: site.labels.contract.toggleContract })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: site.labels.contract.togglePlain }));
    expect(screen.getByText(site.contract.promises[3])).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: site.labels.contract.codeAria })).not.toBeInTheDocument();
  });
});
