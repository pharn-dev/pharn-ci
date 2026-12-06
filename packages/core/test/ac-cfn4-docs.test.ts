import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { codeRow } from "./codeTable.js";

// ti-coverage-flag-narrowing-4 (N1.11, CORE-400), AC-17 and AC-18: the docs say what TI10 and TI11 now read of the
// coverage flags of a test command. Each passage is read inside the test body and compared after folding: backticks
// and bold markers removed, whitespace collapsed and lower-cased, so a phrase wrapped across lines or written as code
// still reads as one.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(`${ROOT}${path}`, "utf8").replace(/\r\n/g, "\n");
const fold = (text: string) => text.replace(/`/g, "").replace(/\*\*/g, "").replace(/\s+/g, " ").toLowerCase();

/** The lines from the heading `heading` (exact) to the next `## ` or `### ` heading, without either. */
function section(lines: readonly string[], heading: string): string[] {
  const start = lines.indexOf(heading);
  if (start === -1) throw new Error(`no heading ${heading}`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith("## ") || l.startsWith("### "));
  return end === -1 ? rest : rest.slice(0, end);
}

/** The top-level bullets of `lines`, each with its indented continuation lines, joined with spaces. */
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

/** Every phrase that `text` (folded) lacks. */
const missingFrom = (text: string, phrases: readonly string[]) => phrases.filter((p) => !fold(text).includes(p));

describe("the docs name the coverage flags TI10 and TI11 read (N1.11)", () => {
  it("AC-17: docs/LIMITS.md says what TI10 and TI11 read of the coverage flags, what they miss, and that diff coverage still does not count an absent file", () => {
    const lines = read("docs/LIMITS.md").split("\n");

    const noCoverable = bullets(lines).filter((b) => b.startsWith("- **No coverable changes passes.**"));
    expect(noCoverable, "one No coverable changes passes bullet").toHaveLength(1);
    expect(
      missingFrom(noCoverable[0] ?? "", [
        "ti10 and ti11 report a test command whose coverage flags narrow",
        "absent from the head coverage report",
        "still not counted as uncovered",
      ]),
      "No coverable changes passes",
    ).toEqual([]);

    const ti10 = section(lines, "### What TI10 misses").join("\n");
    expect(
      missingFrom(ti10, [
        "coverage flags",
        "carried coverage flags at base",
        "a lone --cov-config",
        "does not start with test",
        "environment variable",
        "shell variable",
        "wrapper script",
        "makefile",
        "launcher",
        "the file --cov-config points to",
        "--no-cov",
        "--coverage=false",
        "--coverage.enabled=false",
        "empty value",
        "several values",
        "c8",
        "nyc",
        "moves its coverage run to another script or to a config file",
        "a removed --cov-config",
        "separate word",
        "all-off spelling replaced by the other",
      ]),
      "What TI10 misses",
    ).toEqual([]);

    const ti11 = section(lines, "### What TI11 misses").join("\n");
    expect(
      missingFrom(ti11, [
        "narrowed scope",
        "widened, reordered or removed",
        "--flag=value",
        "is no removal",
        "separate word",
        "is empty or is quoted",
        "does not start with -",
        "--cov=<value> excepted",
        "removed-step finding",
        "a first --cov=<value> that leaves the changed source out",
        "continuation line",
        "a --cov with no value where the coverage config names a narrower scope",
      ]),
      "What TI11 misses",
    ).toEqual([]);

    const ti09 = section(lines, "### What TI09 misses").join("\n");
    expect(missingFrom(ti09, ["ti10 and ti11 read the coverage scope flags"]), "What TI09 misses").toEqual([]);
  });

  it("AC-18: docs/coverage.md, the TI10 and TI11 code rows, the TI11 signal row and the CHANGELOG name a narrowed coverage scope flag", () => {
    expect(
      missingFrom(read("docs/coverage.md"), ["ti10 and ti11 report a coverage scope narrowed by a command-line flag"]),
      "docs/coverage.md",
    ).toEqual([]);

    expect(missingFrom(codeRow("TEST_INTEGRITY_TI10"), ["narrowed coverage scope flag"]), "TI10 code row").toEqual([]);
    expect(missingFrom(codeRow("TEST_INTEGRITY_TI11"), ["narrowed coverage scope flag"]), "TI11 code row").toEqual([]);

    const rows = read("docs/checks/test-integrity.md")
      .split("\n")
      .filter((l) => l.startsWith("| TI11 |"));
    expect(rows, "one TI11 row in the signal table").toHaveLength(1);
    const row = rows[0] ?? "";
    expect(
      missingFrom(row, [
        "narrowed coverage scope flag",
        "is a removal on a command that had no coverage switch",
        "limits.md",
      ]),
      "TI11 signal row",
    ).toEqual([]);
    expect(fold(row), "TI11 signal row: block").toMatch(/block[^|]*narrowed coverage scope flag/);

    const changelog = read("CHANGELOG.md").split("\n");
    const start = changelog.indexOf("## [Unreleased]");
    expect(start, "CHANGELOG has an Unreleased section").toBeGreaterThanOrEqual(0);
    const rest = changelog.slice(start + 1);
    const end = rest.findIndex((l) => l.startsWith("## ["));
    const unreleased = end === -1 ? rest : rest.slice(0, end);
    const phrases = [
      "core-400",
      "ti10 and ti11 report a test command whose coverage scope a command-line flag narrows",
      "no longer reports a widened, reordered or removed coverage scope flag as a removed step",
    ];
    const holding = bullets(unreleased).filter((b) => missingFrom(b, phrases).length === 0);
    expect(holding.length, "one Unreleased bullet holds every phrase").toBeGreaterThanOrEqual(1);
  });
});
