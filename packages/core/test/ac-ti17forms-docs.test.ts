import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIXTURES } from "./helpers.js";

// ti17-assert-forms, AC-10. Reads the documentation as text; nothing the build adds is loaded. White space is folded
// to single spaces so a phrase wrapped over two lines still matches. Code phrases are matched exactly, prose phrases
// ignoring case.

const ROOT = new URL("../", `file://${FIXTURES}`);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const fold = (text: string) => text.replace(/\s+/g, " ");

/** The one line for which `holds` is true. */
function oneLine(text: string, label: string, holds: (line: string) => boolean): string {
  const lines = text.split("\n").filter(holds);
  expect(lines, `one line: ${label}`).toHaveLength(1);
  return lines[0] as string;
}

/** From the line that starts with `start` up to, not including, the next line for which `stop` holds. */
function sectionFrom(text: string, start: string, stop: (line: string) => boolean): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith(start));
  expect(at, `a line starts ${start}`).toBeGreaterThanOrEqual(0);
  let end = at + 1;
  while (end < lines.length && !stop(lines[end] as string)) end++;
  return lines.slice(at, end).join("\n");
}

/** The list items of a section: each `- ` line with its indented continuation lines, and each other non-blank line. */
function items(section: string): string[] {
  const out: string[] = [];
  for (const line of section.split("\n")) {
    if (line.trim() === "") continue;
    const continues = /^\s+\S/.test(line) && !/^\s*- /.test(line) && out.length > 0;
    if (continues) out[out.length - 1] += ` ${line.trim()}`;
    else out.push(line.trim());
  }
  return out;
}

describe("the docs say TI17 reads the node:assert, chai and unittest self-comparison spellings", () => {
  it("AC-10: the TI17 signal row of test-integrity.md names node:assert and chai; the CHANGELOG Unreleased section holds a CORE-400 N1.14 line saying TI17 reports a value compared with itself in the node:assert, chai and unittest spellings with no new message code", () => {
    const checks = read("docs/checks/test-integrity.md");
    const row = oneLine(checks, "starts `| TI17 |`", (l) => l.startsWith("| TI17 |"));
    expect(row, "the TI17 row names node:assert").toContain("node:assert");
    expect(row.toLowerCase(), "the TI17 row names chai").toContain("chai");
    expect(fold(row).toLowerCase(), "the TI17 row says compared with itself").toContain("compared with itself");

    const changelog = read("CHANGELOG.md");
    const unreleased = sectionFrom(changelog, "## [Unreleased]", (l) => l.startsWith("## "));
    const named = items(unreleased).filter((item) => item.includes("CORE-400") && item.includes("N1.14"));
    expect(named.length, "an Unreleased line names CORE-400 and N1.14").toBeGreaterThan(0);
    const matching = named.filter((item) => {
      const lower = fold(item).toLowerCase();
      return (
        item.includes("TI17") &&
        item.includes("node:assert") &&
        lower.includes("chai") &&
        lower.includes("unittest") &&
        lower.includes("compared with itself") &&
        lower.includes("no new message code")
      );
    });
    expect(
      matching,
      "a CORE-400 N1.14 line says TI17, compared with itself, node:assert, chai, unittest and no new message code",
    ).toHaveLength(1);
  });
});
