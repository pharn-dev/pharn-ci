import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIXTURES } from "./helpers.js";

// ti17-self-compare-2, AC-9. Reads docs/LIMITS.md as text; nothing the build adds is loaded. White space is folded to
// single spaces so a phrase wrapped over two lines still matches. Code phrases are matched exactly (case-sensitive),
// prose phrases ignoring case. The assertion opener is built from parts, so this file holds no self-comparison as
// written.

const ROOT = new URL("../", `file://${FIXTURES}`);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const fold = (text: string) => text.replace(/\s+/g, " ");
const EXPECT = ["exp", "ect"].join("");
const SELF_JS = `${EXPECT}(x).toBe(x)`;
const SELF_PY = "assert x == x";

/** The bullet that opens with `opener`: its first line and every continuation line up to the next item or blank line. */
function bullet(text: string, opener: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith(opener));
  expect(at, `a line starts ${opener}`).toBeGreaterThanOrEqual(0);
  let end = at + 1;
  while (end < lines.length) {
    const line = lines[end] as string;
    if (line.trim() === "" || line.startsWith("- ") || line.startsWith("#")) break;
    end++;
  }
  return lines.slice(at, end).join("\n");
}

/** From the `### What TI17 misses` heading to the next `### ` or `## ` heading. */
function ti17Misses(text: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith("### What TI17 misses"));
  expect(at, "a `### What TI17 misses` heading").toBeGreaterThanOrEqual(0);
  let end = at + 1;
  while (end < lines.length && !(lines[end] as string).startsWith("### ") && !(lines[end] as string).startsWith("## "))
    end++;
  return lines.slice(at, end).join("\n");
}

type Phrase = { code: string } | { prose: string };

function missing(text: string, phrases: readonly Phrase[]): string[] {
  const folded = fold(text);
  const lower = folded.toLowerCase();
  return phrases
    .filter((p) => ("code" in p ? !folded.includes(p.code) : !lower.includes(p.prose.toLowerCase())))
    .map((p) => ("code" in p ? p.code : p.prose));
}

const MISSES: Phrase[] = [
  { prose: "compared with itself" },
  { prose: "a call" },
  { code: "`await`" },
  { code: "`new`" },
  { code: "`++`" },
  { code: "`--`" },
  { prose: "template literal" },
  { prose: "more than one line" },
  { prose: "negated" },
  { prose: "literal on both sides" },
  { code: "TI06" },
  { code: "NaN" },
  { code: "__eq__" },
  { prose: "getter" },
];

describe("docs/LIMITS.md names the self-comparison TI17 reads and what it misses", () => {
  it("AC-9: LIMITS no longer holds the CORE-623 follow-up; the TI06 tautology entry says TI17 reports the self-comparisons; What TI17 misses names the self-comparison and its misses", () => {
    const limits = read("docs/LIMITS.md");
    expect(limits, "the follow-up is gone").not.toContain("follow-up CORE-623");

    const tautology = fold(bullet(limits, "- **Tautologies are literal.**"));
    expect(tautology).toContain(SELF_JS);
    expect(tautology).toContain(SELF_PY);
    expect(tautology).toContain("TI17");
    expect(tautology, "the TI06 entry says TI17 reports them").toMatch(/TI17 reports|reported by TI17/i);
    expect(tautology, "the TI06 entry no longer says TI17 does not read them").not.toMatch(/TI17 does not read/i);

    expect(missing(ti17Misses(limits), MISSES), "What TI17 misses: phrases not found").toEqual([]);
  });
});
