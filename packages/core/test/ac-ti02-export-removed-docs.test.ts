import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { codeRow } from "./codeTable.js";

// The documents are read as they are at HEAD. Each section is read as text with whitespace collapsed, and with the
// backticks and bold markers of Markdown left out, so a phrase matches whatever code spans or emphasis surround it.

const ROOT = new URL("../../../", import.meta.url);

const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8").replace(/\r\n/g, "\n");
const plain = (text: string) => text.replace(/`/g, "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();

/** The lines from the heading `heading` to the next heading of its level or higher. */
function section(text: string, heading: string): string[] {
  const lines = text.split("\n");
  const start = lines.indexOf(heading);
  expect(start, `the document has the heading ${heading}`).toBeGreaterThanOrEqual(0);
  const level = (/^#+/.exec(heading)?.[0] ?? "#").length;
  const end = lines.findIndex((line, i) => i > start && new RegExp(`^#{1,${level}} `).test(line));
  return lines.slice(start + 1, end < 0 ? lines.length : end);
}

/** The top-level bullets of a section, each with its continuation lines, as plain text. */
function bullets(lines: readonly string[]): string[] {
  const out: string[] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (line.startsWith("- ")) {
      if (current !== null) out.push(plain(current.join(" ")));
      current = [line.slice(2)];
    } else if (current !== null && line.trim() !== "" && /^\s/.test(line)) {
      current.push(line);
    } else if (current !== null) {
      out.push(plain(current.join(" ")));
      current = null;
    }
  }
  if (current !== null) out.push(plain(current.join(" ")));
  return out;
}

const ti02Misses = () => section(read("docs/LIMITS.md"), "### What TI02 misses");

/** The one bullet of "What TI02 misses" that holds `phrase`. */
function bulletWith(phrase: string): string {
  const found = bullets(ti02Misses()).filter((b) => b.includes(phrase));
  expect(found, `exactly one bullet of What TI02 misses holds "${phrase}"`).toHaveLength(1);
  return found[0] ?? "";
}

describe("docs: TI02's subject-gone rule, its parametrize row rule and the superset known false block", () => {
  it("AC-11: What TI02 misses names the subject-gone rule at info, JavaScript and TypeScript only, the Python miss, and the moved and renamed exports it does not look for", () => {
    const text = plain(ti02Misses().join("\n"));
    expect(text).toContain("subject is gone");

    const rule = bulletWith("subject is gone");
    expect(rule).toMatch(/\binfo\b/);
    expect(rule).toContain("JavaScript and TypeScript only");
    expect(rule, "a Python test removed with the function it called").toMatch(/Python test/);
    expect(rule, "is still reported").toMatch(/still reported/);
    expect(rule).toContain("moved to another module");
    expect(rule, "only the test file's own imports are read").toMatch(/imports/);
    expect(rule).toContain("renamed inside");
  });

  it("AC-12: What TI02 misses names the parametrize row rule with fewer rows, the name or call table, pytest.param rows marked skip, skipif or xfail, the variable marks, and the superset known false block", () => {
    const text = plain(ti02Misses().join("\n"));
    expect(text).toContain("fewer rows");

    const rule = bulletWith("fewer rows");
    expect(rule).toContain("parametrize");
    expect(rule, "a table that is a name or a call clears nothing").toMatch(/\bname\b/);
    expect(rule).toMatch(/\bcall\b/);
    expect(rule).toContain("clears nothing");
    expect(rule).toContain("pytest.param");
    expect(rule).toMatch(/\bskip\b/);
    expect(rule).toMatch(/\bskipif\b/);
    expect(rule).toMatch(/\bxfail\b/);
    expect(rule).toContain("not counted");
    expect(rule).toContain("variable");
    expect(rule).toContain("still counts");

    const superset = bullets(ti02Misses()).filter(
      (b) => b.includes("superset") && b.includes("known false block") && b.includes("accept label"),
    );
    expect(superset, "one bullet holds superset, known false block and accept label").toHaveLength(1);
  });

  it("AC-13: the Unreleased CHANGELOG line names CORE-413, TI02 at info for a removed export and the parametrize table with fewer rows; the TI02 rows of docs/output.md and docs/checks/test-integrity.md name info", () => {
    const changelog = read("CHANGELOG.md").split("\n");
    const start = changelog.indexOf("## [Unreleased]");
    expect(start, "CHANGELOG.md has an [Unreleased] section").toBeGreaterThanOrEqual(0);
    const end = changelog.findIndex((line, i) => i > start && line.startsWith("## ["));
    const unreleased = changelog.slice(start + 1, end < 0 ? changelog.length : end);
    const entries = bullets(unreleased).filter((b) => b.includes("CORE-413"));
    expect(entries, "one Unreleased entry names CORE-413").toHaveLength(1);
    const entry = entries[0] ?? "";
    expect(entry).toContain("TI02");
    expect(entry).toMatch(/\binfo\b/);
    expect(entry).toContain("export");
    expect(entry).toContain("parametrize");
    expect(entry).toContain("fewer rows");

    expect(plain(codeRow("TEST_INTEGRITY_TI02"))).toMatch(/\binfo\b/);

    const rows = read("docs/checks/test-integrity.md")
      .split("\n")
      .filter((line) => line.startsWith("| TI02 |"));
    expect(rows, "docs/checks/test-integrity.md has one line starting | TI02 |").toHaveLength(1);
    expect(plain(rows[0] ?? "")).toMatch(/\binfo\b/);
  });
});
