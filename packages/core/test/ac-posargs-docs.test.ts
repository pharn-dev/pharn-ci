import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { codeRow } from "./codeTable.js";

// CORE-621: the code table of docs/output.md, the TI11 row of docs/checks/test-integrity.md and the 0.13.0 part of
// CHANGELOG.md name the positional reading of TI10 and the named-test-files warn of TI11.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8").replace(/\r\n/g, "\n");
const NAMED_STEP = /added step that runs only named test files/i;

/** The bullets between `## [0.13.0] - 2026-12-09` and the next `## [` heading, each with its wrapped lines joined. */
function unreleasedBullets(changelog: string): string[] {
  const lines = changelog.split("\n");
  const start = lines.findIndex((line) => line.startsWith("## [0.13.0] - 2026-12-09"));
  expect(start, "CHANGELOG.md has a 0.13.0 section").toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("## ["));
  const bullets: string[] = [];
  for (const line of end < 0 ? rest : rest.slice(0, end)) {
    if (line.startsWith("- ")) bullets.push(line.slice(2));
    else if (/^\s+\S/.test(line) && bullets.length > 0) bullets[bullets.length - 1] += ` ${line.trim()}`;
  }
  return bullets.map((bullet) => bullet.replace(/\s+/g, " "));
}

describe("CORE-621: the code table, the signal table and the changelog", () => {
  it("AC-22: the TI10 and TI11 rows and the TI11 signal row name the new readings, and CHANGELOG.md names CORE-621 under 0.13.0", () => {
    expect(codeRow("TEST_INTEGRITY_TI10"), "the TI10 code row").toMatch(/positional test file or directory/i);

    const ti11Code = codeRow("TEST_INTEGRITY_TI11");
    expect(ti11Code, "the TI11 code row names the added named-files step").toMatch(NAMED_STEP);
    expect(ti11Code, "the TI11 code row names it as a warn").toMatch(
      /`?warn`?[^|]*added step that runs only named test files|added step that runs only named test files[^|]*`?warn`?/i,
    );

    const signalRow = read("docs/checks/test-integrity.md")
      .split("\n")
      .find((line) => line.startsWith("| TI11 |"));
    expect(signalRow, "docs/checks/test-integrity.md has a TI11 row").toBeDefined();
    expect(signalRow, "the TI11 signal row names the added named-files step").toMatch(NAMED_STEP);
    expect(signalRow, "the TI11 signal row names it as a warn").toMatch(
      /`?warn`?[^|]*added step that runs only named test files|added step that runs only named test files[^|]*`?warn`?/i,
    );

    const bullet = unreleasedBullets(read("CHANGELOG.md")).find((entry) => entry.includes("CORE-621"));
    expect(bullet, "a 0.13.0 line names CORE-621").toBeDefined();
    expect(bullet, "it names TI10").toMatch(/\bTI10\b/);
    expect(bullet, "TI10 reads positional test-file arguments").toMatch(/positional test-file arguments?/i);
    expect(bullet, "it names TI11").toMatch(/\bTI11\b/);
    expect(bullet, "TI11 warns").toMatch(/\bwarns?\b/i);
    expect(bullet, "on an added step that runs only named test files").toMatch(NAMED_STEP);
  });
});
