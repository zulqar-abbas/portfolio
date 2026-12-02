import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { tokens, type Palette } from "@/lib/design/tokens";

const css = readFileSync(path.resolve(__dirname, "../../app/globals.css"), "utf8");

/** Extracts the body of the first block that follows `opener` (balanced braces). */
function block(opener: RegExp, source: string = css): string {
  const m = opener.exec(source);
  if (!m) throw new Error(`block not found: ${opener}`);
  let depth = 1;
  let i = m.index + m[0].length;
  const start = i;
  while (i < source.length && depth > 0) {
    if (source[i] === "{") depth++;
    if (source[i] === "}") depth--;
    i++;
  }
  return source.slice(start, i - 1);
}

function declared(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2].toLowerCase();
  return out;
}

function expected(p: Palette): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(p)) out[k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = v.toLowerCase();
  return out;
}

describe("globals.css matches lib/design/tokens.ts", () => {
  // Catches: CSS and TS tokens drifting apart, so the contrast test checks values the site does not use.
  it("light palette in :root equals tokens.light", () => {
    expect(declared(block(/:root\s*\{/))).toEqual(expected(tokens.light));
  });

  // Catches: dark-mode CSS values drifting from tokens.dark.
  it("dark palette in prefers-color-scheme: dark equals tokens.dark", () => {
    const media = block(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{/);
    expect(declared(block(/:root\s*\{/, media))).toEqual(expected(tokens.dark));
  });
});
