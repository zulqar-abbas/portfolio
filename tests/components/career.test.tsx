import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { site } from "@/lib/site/data";
import type { YearMonth } from "@/lib/site/schema";
import { CareerSection } from "@/components/career/CareerSection";
import { ContractSection } from "@/components/contract/ContractSection";

const NOW: YearMonth = "2026-12";

describe("career rows and contract", () => {
  // Catches: career content unreadable without JS (a role's text rendered only after a client interaction, or
  // missing from the static HTML), or the wrong row open on load (the default role closed, or every row open).
  it("server HTML has the default role's row open, the others closed, and every role's walked-into and left-behind text", () => {
    const html = renderToStaticMarkup(<CareerSection site={site} now={NOW} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const rows = Array.from(doc.querySelectorAll<HTMLDetailsElement>("details[data-role-id]"));
    expect(rows.map((r) => r.dataset.roleId).sort()).toEqual(site.roles.map((r) => r.id).sort());
    const open = rows.filter((r) => r.hasAttribute("open")).map((r) => r.dataset.roleId);
    expect(open).toEqual([site.career.defaultRoleId]);
    for (const role of site.roles) {
      const row = rows.find((r) => r.dataset.roleId === role.id);
      expect(row?.querySelector("summary")?.textContent, `summary of ${role.id}`).toContain(role.company);
      const body = Array.from(row?.children ?? []).filter((el) => el.tagName !== "SUMMARY").map((el) => el.textContent).join(" ");
      expect(body, `walked into for ${role.id}`).toContain(role.walkedInto);
      expect(body, `left behind for ${role.id}`).toContain(role.leftBehind);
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
