import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { codeRow } from "./codeTable.js";

// CORE-405 (N1.1). The documents are read inside the test body: the AC test is written before they change. Each check
// looks for the names of the settings, files and limits the criterion lists, in the section that must carry them, and
// never for a whole sentence.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

const read = (path: string) => readFileSync(`${ROOT}${path}`, "utf8").replace(/\r\n/g, "\n");

/** The text from the line `heading` to the next heading of the same or a higher level (or the end). */
function section(text: string, heading: string): string {
  const lines = text.split("\n");
  const start = lines.indexOf(heading);
  expect(start, `the heading ${heading}`).toBeGreaterThanOrEqual(0);
  const level = /^#+/.exec(heading)?.[0].length ?? 1;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => {
    const hashes = /^(#+) /.exec(line)?.[1];
    return hashes !== undefined && hashes.length <= level;
  });
  return (end === -1 ? rest : rest.slice(0, end)).join("\n");
}

/** Asserts that `text` holds every token (a string, or a pattern), naming `where` and the token in the message. */
function expectNames(text: string, where: string, tokens: readonly (string | RegExp)[]): void {
  for (const token of tokens) {
    if (typeof token === "string") expect(text, `${where} names ${token}`).toContain(token);
    else expect(text, `${where} matches ${token}`).toMatch(token);
  }
}

/** The coverage-scope settings TI09 judges, by the names the documents use for them. */
const SETTINGS = ["coverage.include", "collectCoverageFrom", "omit", "source", "fail_under"];

describe("CORE-405: the coverage-scope rules are documented", () => {
  it("AC-14: LIMITS names each coverage-scope limit under What TI09 misses and .coveragerc in its section 8 list; coverage.md, the TI09 rows of test-integrity.md and output.md name the settings; THREAT-MODEL names the coverage INI and TOML reading as untrusted input; the CHANGELOG 0.13.0 section names the rules, .coveragerc and the limits", () => {
    const limits = read("docs/LIMITS.md");
    const misses = section(limits, "### What TI09 misses");
    expectNames(misses, "What TI09 misses", [
      // Coverage settings set by CLI flags in scripts or workflows, and any other way a file leaves the report.
      /CLI flags?/,
      /(leaves?|left|out of|dropped from|drops? from|missing from) the (coverage )?report/i,
      // .coveragerc.toml is not read.
      ".coveragerc.toml",
      // Dotted source packages.
      "mypkg.sub",
      // .coveragerc fails closed when its head cannot be read; a deleted .coveragerc is not read.
      /fails? closed/i,
      /deleted `?\.coveragerc/i,
      // Settings moved between files, or between [run] and [report] omit, as false blocks.
      /moved between/i,
      /false block/i,
      // The pytest-cov addopts flags.
      "--cov-fail-under",
      "--no-cov",
      "--cov-config",
      // A removed test.coverage.include, collectCoverageFrom, source or omit key is not judged.
      "test.coverage.include",
      "collectCoverageFrom",
      // Only ASCII decimal fail_under values are read.
      /ASCII decimal/i,
      "fail_under",
      // coverage.py's section choice.
      "real_section",
      "7.18.1a0",
      // [report] omit, [run] include, [report] include and source_pkgs are not judged.
      "source_pkgs",
      // The full comparison of the effective coverage.py config across files is not done.
      /effective/i,
    ]);
    expect(misses, "What TI09 misses names .coveragerc").toContain(".coveragerc");
    const sizes = section(limits, "## 8. Size limits");
    expect(sizes, "the basename list of section 8 includes .coveragerc").toContain("`.coveragerc`");

    expectNames(read("docs/coverage.md"), "docs/coverage.md", ["TI09", ...SETTINGS]);
    const testIntegrity = read("docs/checks/test-integrity.md")
      .split("\n")
      .find((line) => line.startsWith("| TI09 |"));
    expect(testIntegrity, "docs/checks/test-integrity.md has a TI09 row").toBeDefined();
    expectNames(testIntegrity ?? "", "the TI09 row of docs/checks/test-integrity.md", SETTINGS);
    const outputRow = codeRow("TEST_INTEGRITY_TI09");
    expect(outputRow, "the TEST_INTEGRITY_TI09 row keeps TI09:").toContain("TI09:");
    expectNames(outputRow, "the TEST_INTEGRITY_TI09 row of docs/output.md", SETTINGS);

    const threat = read("docs/THREAT-MODEL.md")
      .split("\n")
      .filter((line) => line.includes(".coveragerc"));
    expect(
      threat.some((line) => /untrusted/i.test(line) && line.includes("tool.coverage")),
      "docs/THREAT-MODEL.md has a line that names the .coveragerc and [tool.coverage] reading as untrusted input",
    ).toBe(true);

    const unreleased = section(read("CHANGELOG.md"), "## [0.13.0] - 2026-12-09");
    expectNames(unreleased, "CHANGELOG 0.13.0", [
      "TI09",
      "test.coverage.include",
      "collectCoverageFrom",
      "omit",
      "source",
      "fail_under",
      ".coveragerc",
      ".coveragerc.toml",
      /CLI flags?/,
      /dotted/i,
      /fails? closed/i,
      /deleted `?\.coveragerc/i,
      /moved between/i,
      "--cov-fail-under",
      "--no-cov",
      "--cov-config",
      /ASCII decimal/i,
      "source_pkgs",
      /effective/i,
    ]);
  });
});
