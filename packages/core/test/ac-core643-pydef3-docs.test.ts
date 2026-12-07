import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// CORE-643, AC-22 to AC-24: the docs say what the Python patch rule of TI12 reads and misses. Each file is read inside
// its test body. Wrapped lines are joined and Markdown code and emphasis marks dropped before a phrase is looked for,
// so a phrase may be wrapped or set in code.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** `text` as plain words: backticks and asterisks dropped, every run of whitespace one space. */
const plain = (text: string) => text.replace(/[`*]/g, "").replace(/\s+/g, " ");

/** The lines from the one starting with `start` up to, not including, the first later line `end` matches. */
function between(text: string, start: string, end: RegExp): string {
  const lines = text.split("\n");
  const first = lines.findIndex((line) => line.startsWith(start));
  if (first < 0) throw new Error(`no line starts with ${start}`);
  const after = lines.slice(first + 1).findIndex((line) => end.test(line));
  return lines.slice(first, after < 0 ? lines.length : first + 1 + after).join("\n");
}

/** The one line of `text` that starts with `start`. */
function lineStarting(text: string, start: string): string {
  const lines = text.split("\n").filter((line) => line.startsWith(start));
  expect(lines, `one line starts with ${start}`).toHaveLength(1);
  return lines[0] as string;
}

const has = (text: string, phrase: string) => plain(text).toLowerCase().includes(phrase.toLowerCase());

describe("docs: the Python patch rule of TI12", () => {
  it("AC-22: docs/LIMITS.md, What TI12 misses, says a Python patch counts only when the patched definition changes and names each miss", () => {
    const section = between(read("docs/LIMITS.md"), "### What TI12 misses", /^#{1,3} /);
    const phrases = [
      "patched definition",
      "top-level assignment",
      "star import",
      "could not be read",
      "three import hops",
      "re-exported",
      "class attribute",
      "decorator lines",
      "at run time",
      "bound again",
      "best effort",
    ];
    for (const phrase of phrases) expect.soft(has(section, phrase), `the section says ${phrase}`).toBe(true);
  });

  it("AC-23: docs/THREAT-MODEL.md rows A1 and C3 and residual 20 name the changed Python source files, read at HEAD, parsed only, best effort", () => {
    const model = read("docs/THREAT-MODEL.md");
    const a1 = lineStarting(model, "| A1 ");
    const c3 = lineStarting(model, "| C3 ");
    const residual = between(model, "20. **The Python test index", /^21\. /);
    for (const [name, text] of [
      ["row A1", a1],
      ["row C3", c3],
      ["residual 20", residual],
    ] as const) {
      expect.soft(has(text, "changed Python source files"), `${name} names the changed Python source files`).toBe(true);
    }
    const row = plain(c3);
    expect.soft(row, "row C3: read at HEAD").toContain("HEAD");
    expect.soft(row, "row C3: under the caps of the Python test files").toMatch(/\bcaps\b/i);
    expect.soft(row, "row C3: only parsed").toMatch(/\bparsed\b/i);
    expect.soft(row, "row C3: never imported or run").toMatch(/\bnever imported\b/i);
    expect.soft(has(residual, "best effort"), "residual 20 says best effort").toBe(true);
  });

  it("AC-24: the TI12 row says patched definition, test-integrity.md says TI12 reads the changed Python source files at HEAD without running them, and CHANGELOG.md has the CORE-643 line", () => {
    const checks = read("docs/checks/test-integrity.md");
    expect(has(lineStarting(checks, "| TI12 |"), "patched definition"), "the TI12 row").toBe(true);

    const sentences = plain(checks).split(/\.\s+/);
    const reading = sentences.filter(
      (s) =>
        /changed Python source files/i.test(s) &&
        s.includes("TI12") &&
        s.includes("HEAD") &&
        /without running|never run|not run|never executed|not executed|never imported/i.test(s),
    );
    expect(
      reading.length,
      "a sentence says TI12 reads the changed Python source files at HEAD without running them",
    ).toBeGreaterThan(0);

    const changelog = read("CHANGELOG.md");
    const unreleased = between(changelog, "## [Unreleased]", /^## \[/);
    const entries: string[] = [];
    for (const line of unreleased.split("\n")) {
      if (line.startsWith("- ")) entries.push(line);
      else if (line.startsWith("  ") && entries.length > 0) entries[entries.length - 1] += `\n${line}`;
    }
    const line = entries.find(
      (entry) =>
        entry.includes("CORE-643") &&
        entry.includes("TI12") &&
        has(entry, "python") &&
        has(entry, "patched definition") &&
        has(entry, "no new message code"),
    );
    expect(
      line,
      "an Unreleased line names CORE-643 and TI12, the patched definition and no new message code",
    ).toBeDefined();
  });
});
