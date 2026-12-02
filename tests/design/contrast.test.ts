import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/design/contrast";
import { tokens } from "@/lib/design/tokens";

const AA = 4.5;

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
      // Text on soft surfaces: selected career rows.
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

    // Catches: unreadable primary buttons (accent-ink text on accent background).
    it(`${theme}: accentInk on accent >= ${AA}`, () => {
      expect(contrastRatio(p.accentInk, p.accent)).toBeGreaterThanOrEqual(AA);
    });
  }
});
