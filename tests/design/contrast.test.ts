import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/design/contrast";
import { tokens } from "@/lib/design/tokens";

const AA = 4.5;

/** The contract code panel's syntax colours are hex literals in contract.css, drawn on `--stage` in both themes. */
const contractCss = readFileSync(path.resolve(__dirname, "../../components/contract/contract.css"), "utf8");
function cssColour(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = contractCss.match(new RegExp(`${escaped}[^{]*\\{[^}]*?[^-]color:\\s*(#[0-9a-fA-F]{6})`));
  if (!match?.[1]) throw new Error(`no hex colour for ${selector} in contract.css`);
  return match[1];
}
const codeColours: ReadonlyArray<[string, string]> = [
  ["code text (.ct-code)", cssColour(".ct-code")],
  ["keyword (.c-k)", cssColour(".c-k")],
  ["string (.c-s)", cssColour(".c-s")],
  ["comment (.c-c)", cssColour(".c-c")],
];

describe("Petrol palette contrast (WCAG AA, 4.5:1)", () => {
  // Catches: a contrast formula bug (wrong luminance gamma/weights) that would make every other check meaningless.
  it("computes black on white as exactly 21:1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 2);
  });

  for (const theme of ["light", "dark"] as const) {
    const p = tokens[theme];
    const pairs: ReadonlyArray<[string, string, string]> = [
      ["ink", p.ink, p.bg],
      ["muted", p.muted, p.bg],
      ["muted", p.muted, p.surface],
      ["accent", p.accent, p.bg],
      ["accent", p.accent, p.surface],
      ["ink", p.ink, p.soft],
      // Text on soft surfaces: muted copy, and the accent "Core" tag on What I do row 01.
      ["muted", p.muted, p.soft],
      ["accent", p.accent, p.soft],
      // Quiet mono labels (header role tag, kickers) and the dark footer band.
      ["faint", p.faint, p.bg],
      ["faint", p.faint, p.surface],
      ["invInk", p.invInk, p.inv],
      ["invMuted", p.invMuted, p.inv],
    ];
    for (const [name, fg, bg] of pairs) {
      // Catches: a token edit that makes text unreadable in one theme.
      it(`${theme}: ${name} ${fg} on ${bg} >= ${AA}`, () => {
        expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA);
      });
    }

    for (const [name, fg] of codeColours) {
      // Catches: a contract code panel colour (e.g. the prototype's #6f8b8d comment, 4.14:1) unreadable on the stage.
      it(`${theme}: contract ${name} ${fg} on stage ${p.stage} >= ${AA}`, () => {
        expect(contrastRatio(fg, p.stage)).toBeGreaterThanOrEqual(AA);
      });
    }

    // Catches: unreadable primary buttons (accent-ink text on accent background).
    it(`${theme}: accentInk on accent >= ${AA}`, () => {
      expect(contrastRatio(p.accentInk, p.accent)).toBeGreaterThanOrEqual(AA);
    });
  }
});
