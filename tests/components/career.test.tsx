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

  // Catches: the contract unreadable without JS, or the wrong view first.
  it("server HTML holds both views and the contract radio is the checked default", () => {
    const html = renderToStaticMarkup(<ContractSection site={site} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const items = Array.from(doc.querySelectorAll("li")).map((li) => li.textContent);
    const allLines = [...site.contract.needs, ...site.contract.gives, ...site.contract.promises];
    expect(items).toEqual(expect.arrayContaining(allLines));
    const code = doc.querySelector("pre");
    expect(code?.textContent).toContain(site.labels.contract.interfaceName);
    for (const line of allLines) expect(code?.textContent).toContain(line);
    const group = doc.querySelector(`[role="radiogroup"]`);
    const labelEl = doc.getElementById(group?.getAttribute("aria-labelledby") ?? "");
    expect(labelEl?.textContent).toBe(site.labels.contract.viewGroup);
    const radios = Array.from(group?.querySelectorAll<HTMLInputElement>("input[type=radio]") ?? []);
    expect(radios).toHaveLength(2);
    const checked = radios.filter((r) => r.hasAttribute("checked"));
    expect(checked).toHaveLength(1);
    expect(doc.querySelector(`label[for="${checked[0].id}"]`)?.textContent).toBe(site.labels.contract.toggleContract);
  });

  // Catches: screen-reader users getting only a generic label instead of the contract text, or keyboard focus
  // landing inside the aria-hidden code view (a scrollable region Chrome would otherwise make focusable).
  it("keeps the code view out of the accessibility tree so screen readers read the plain-words lists", () => {
    const html = renderToStaticMarkup(<ContractSection site={site} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const pre = doc.querySelector("pre");
    expect(pre?.getAttribute("aria-hidden")).toBe("true");
    expect(pre?.hasAttribute("role")).toBe(false);
    expect(pre?.hasAttribute("aria-label")).toBe(false);
    // Chrome can make a scrollable <pre> keyboard-focusable; an aria-hidden region must not take focus.
    expect(pre?.getAttribute("tabindex")).toBe("-1");
    expect(doc.querySelectorAll(".ct-cols ul")).toHaveLength(3);
  });

  // Catches: the "In plain words" label not driving the radio group (view switch broken or both radios checked).
  it("selecting In plain words checks that radio and unchecks the contract one", () => {
    render(<ContractSection site={site} />);
    const contract = screen.getByRole("radio", { name: site.labels.contract.toggleContract });
    const plain = screen.getByRole("radio", { name: site.labels.contract.togglePlain });
    expect(contract).toBeChecked();
    fireEvent.click(screen.getByText(site.labels.contract.togglePlain, { selector: "label" }));
    expect(plain).toBeChecked();
    expect(contract).not.toBeChecked();
  });
});
