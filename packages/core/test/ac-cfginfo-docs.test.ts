import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// config-changed-info-level-2 (CORE-415), AC-12: the documents state the levels of CONFIG_CHANGED_IN_DIFF. The files are
// read as text at HEAD; docs/LIMITS.md is read with its line breaks taken as spaces, since its prose is wrapped.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const CODE = "CONFIG_CHANGED_IN_DIFF";

/** The bullets of one changelog part, each with its wrapped lines joined by spaces. */
function entries(part: readonly string[]): string[] {
  const out: string[] = [];
  for (const line of part) {
    if (line.startsWith("- ")) out.push(line);
    else if (line.trim() !== "" && out.length > 0) out[out.length - 1] += ` ${line.trim()}`;
  }
  return out;
}

/** The passages of a markdown file: its blocks between blank lines, split again at each top-level bullet. */
function passages(markdown: string): string[] {
  const out: string[] = [];
  for (const block of markdown.split(/\n[ \t]*\n/)) {
    let current: string[] = [];
    for (const line of block.split("\n")) {
      if (/^[-*] /.test(line) && current.length > 0) {
        out.push(current.join(" "));
        current = [];
      }
      current.push(line.trim());
    }
    if (current.length > 0) out.push(current.join(" "));
  }
  return out;
}

describe("the documents name the info level of CONFIG_CHANGED_IN_DIFF (CORE-415)", () => {
  it("AC-12: one docs/output.md row under 400 characters names info, warn and error; an Unreleased Changed entry names the code, info and CORE-415; docs/LIMITS.md has an info passage and no longer calls the message a warning, never a fail", () => {
    const rows = read("docs/output.md")
      .split("\n")
      .filter((line) => line.startsWith(`| \`${CODE}\``));
    expect(rows, `one ${CODE} row in docs/output.md`).toHaveLength(1);
    const row = rows[0] as string;
    expect(row.length, "the row is shorter than 400 characters").toBeLessThan(400);
    for (const level of ["info", "warn", "error"]) {
      expect(new RegExp(`\\b${level}\\b`).test(row), `the row names ${level}`).toBe(true);
    }

    const changelog = read("CHANGELOG.md").split("\n");
    const unreleased = changelog.indexOf("## [Unreleased]");
    expect(unreleased, "CHANGELOG.md has an Unreleased section").not.toBe(-1);
    const nextRelease = changelog.findIndex((line, i) => i > unreleased && line.startsWith("## "));
    const section = changelog.slice(unreleased + 1, nextRelease === -1 ? undefined : nextRelease);
    const changed = section.indexOf("### Changed");
    expect(changed, "the Unreleased section has a ### Changed heading").not.toBe(-1);
    const nextHeading = section.findIndex((line, i) => i > changed && line.startsWith("### "));
    const changedPart = section.slice(changed + 1, nextHeading === -1 ? undefined : nextHeading);
    const entry = entries(changedPart).find((e) => e.includes(CODE) && /\binfo\b/.test(e) && e.includes("CORE-415"));
    expect(entry, `an Unreleased ### Changed entry with ${CODE}, info and CORE-415`).toBeDefined();

    const limits = read("docs/LIMITS.md");
    const passage = passages(limits).find((p) => p.includes(CODE) && /\binfo\b/.test(p));
    expect(passage, `a docs/LIMITS.md passage with ${CODE} and info`).toBeDefined();
    const flat = limits.replace(/\s*\n\s*/g, " ");
    expect(flat, "docs/LIMITS.md no longer says the message is a warning, never a fail").not.toContain(
      "is a warning, never a `fail`",
    );
  });
});
