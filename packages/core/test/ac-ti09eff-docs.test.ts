import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// CORE-614 (N1.9). The documents are read inside the test body: the AC test is written before they change. Each check
// looks for the names of the settings, files and limits the criterion lists, in the section (or the bullet) that must
// carry them, and never for a whole sentence.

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

/** The top-level bullets of a section: each one from its `- ` line to the next one (wrapped lines included). */
const bullets = (text: string) => text.split(/\n(?=- )/);

/** Asserts that `text` holds every token (a string, or a pattern), naming `where` and the token in the message. */
function expectNames(text: string, where: string, tokens: readonly (string | RegExp)[]): void {
  for (const token of tokens) {
    if (typeof token === "string") expect(text, `${where} names ${token}`).toContain(token);
    else expect(text, `${where} matches ${token}`).toMatch(token);
  }
}

/** True when `text` holds every token. */
const holdsAll = (text: string, tokens: readonly (string | RegExp)[]) =>
  tokens.every((token) => (typeof token === "string" ? text.includes(token) : token.test(text)));

/** The five root coverage.py files; `.coveragerc` alone is matched where it is not the start of `.coveragerc.toml`. */
const ROOT_FILES: readonly (string | RegExp)[] = [
  /\.coveragerc(?!\.toml)/,
  ".coveragerc.toml",
  "setup.cfg",
  "tox.ini",
  "pyproject.toml",
];

/** The phrases `ac-ti09cov-docs.test.ts` pins in "What TI09 misses" (that test stays as it is). */
const CORE405_MISSES: readonly (string | RegExp)[] = [
  /CLI flags?/,
  /(leaves?|left|out of|dropped from|drops? from|missing from) the (coverage )?report/i,
  ".coveragerc.toml",
  "mypkg.sub",
  /fails? closed/i,
  /deleted `?\.coveragerc/i,
  /moved between/i,
  /false block/i,
  "--cov-fail-under",
  "--no-cov",
  "--cov-config",
  "test.coverage.include",
  "collectCoverageFrom",
  /ASCII decimal/i,
  "fail_under",
  "real_section",
  "7.18.1a0",
  "source_pkgs",
  /effective/i,
  ".coveragerc",
];

describe("CORE-614: coverage.py's effective config is documented", () => {
  it("AC-19: LIMITS What TI09 misses names COVERAGE_RCFILE, --cov-config, nested files compared file by file, the defaults, CONFIG_FILE_OPTIONS, the refused head after a defaults base as a false block, a root file named missing and the coverage.py version read; its Deleted config files bullet and section 8 name the root files", () => {
    const limits = read("docs/LIMITS.md");
    const misses = section(limits, "### What TI09 misses");
    expectNames(misses, "What TI09 misses", [
      "COVERAGE_RCFILE",
      "--cov-config",
      /nested/i,
      /file by file/i,
      /coverage\.py(?:'s)? defaults|defaults of coverage\.py/i,
      "CONFIG_FILE_OPTIONS",
      "7.18.1a0.dev1",
      /\b[0-9a-f]{40}\b|no commit was pinned/,
    ]);
    const items = bullets(misses);
    expect(
      items.some((item) => holdsAll(item, [/nested/i, /file by file/i])),
      "a bullet says nested coverage.py files are compared file by file",
    ).toBe(true);
    expect(
      items.some((item) => holdsAll(item, [/defaults/i, /refuse/i, /false block/i])),
      "a bullet names a head the readers refuse after a base built from the defaults as a false block",
    ).toBe(true);
    expect(
      items.some((item) => holdsAll(item, [/root/i, "`missing`", /sources/i])),
      "a bullet says a root file absent from a side's sources is named `missing`",
    ).toBe(true);
    expect(limits, "LIMITS no longer says CORE-614 tracks the comparison").not.toContain(
      "CORE-614 tracks the effective-config comparison",
    );
    expect(limits, "LIMITS never says a broad used rule errs toward a miss").not.toContain("toward a miss");
    expectNames(misses, "What TI09 misses (the CORE-405 phrases)", CORE405_MISSES);

    const deleted = items.find((item) => item.startsWith("- **Deleted config files"));
    expect(deleted, "the Deleted config files bullet").toBeDefined();
    expectNames(deleted ?? "", "the Deleted config files bullet", [...ROOT_FILES, /merge base/i]);

    const sizes = section(limits, "## 8. Size limits");
    expect(sizes, "section 8 still lists `.coveragerc`").toContain("`.coveragerc`");
    expectNames(sizes, "section 8", [
      ".coveragerc.toml",
      /root coverage\.py files?/i,
      /before the (?:modified test files|test files the change modifies)/i,
      "over-file-cap",
    ]);
  });

  it("AC-20: THREAT-MODEL has a line naming the five root coverage.py files as read at the merge base whenever the change touches one, and the CHANGELOG 0.13.0 section has a line naming TI09, the effective config, CONFIG_FILE_OPTIONS and COVERAGE_RCFILE", () => {
    const threat = read("docs/THREAT-MODEL.md").split("\n");
    expect(
      threat.some((line) => holdsAll(line, [...ROOT_FILES, /merge base/i, /touch/i])),
      "a docs/THREAT-MODEL.md line names the five root coverage.py files, the merge base and a change that touches one",
    ).toBe(true);

    const unreleased = bullets(section(read("CHANGELOG.md"), "## [0.13.0] - 2026-12-09"));
    expect(
      unreleased.some((entry) => holdsAll(entry, ["TI09", /effective/i, "CONFIG_FILE_OPTIONS", "COVERAGE_RCFILE"])),
      "a CHANGELOG 0.13.0 entry names TI09, the effective config, CONFIG_FILE_OPTIONS and COVERAGE_RCFILE",
    ).toBe(true);
  });
});
