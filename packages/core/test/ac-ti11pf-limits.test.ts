import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// ti11-total-path-filter, AC-18. docs/LIMITS.md is read inside the test body. A bullet is a line starting `- ` with
// the indented lines under it, joined with single spaces so a phrase wrapped across lines still reads as one.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** The lines from the heading `heading` (exact) to the next `## ` or `### ` heading, without either. */
function section(lines: readonly string[], heading: string): string[] {
  const start = lines.indexOf(heading);
  if (start === -1) throw new Error(`no heading ${heading}`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith("## ") || l.startsWith("### "));
  return end === -1 ? rest : rest.slice(0, end);
}

/** The top-level bullets of `lines`, each with its indented continuation lines, trimmed and joined with spaces. */
function bullets(lines: readonly string[]): string[] {
  const out: string[][] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (line.startsWith("- ")) {
      current = [line];
      out.push(current);
    } else if (current !== null && /^\s+\S/.test(line)) {
      current.push(line);
    } else if (line.trim() !== "") {
      current = null;
    }
  }
  return out.map((b) => b.map((l) => l.trim()).join(" "));
}

const PHRASES = [
  "could not be read in full",
  "paths: ~",
  "branches: ['**']",
  "['**', '!src/**']",
  "run: echo a,**",
  "anchors",
  "compare-API",
  "shallow checkout",
  "200-file",
  "make",
  "cargo",
  "deleting, renaming or reordering",
];

describe("docs/LIMITS.md names what the TI11 path filter rule misses", () => {
  it("AC-18: the Triggers by token bullet no longer defers the path filter, and What TI11 misses holds one bullet naming the fallback and every listed miss", () => {
    const lines = readFileSync(`${ROOT}docs/LIMITS.md`, "utf8").split("\n");
    const misses = section(lines, "### What TI11 misses");
    const all = bullets(misses);

    const triggers = all.filter((b) => b.startsWith("- **Triggers by token.**"));
    expect(triggers, "one Triggers by token bullet").toHaveLength(1);
    expect(triggers[0], "Triggers by token").not.toContain("not even a");
    expect(triggers[0], "Triggers by token").not.toContain("follow-up CORE-622");

    const holding = all.filter((b) => PHRASES.every((p) => b.includes(p)));
    const missing = PHRASES.filter((p) => !all.some((b) => b.includes(p)));
    expect(holding, `one bullet holds every phrase (no bullet holds: ${missing.join(" | ")})`).toHaveLength(1);
  });
});
