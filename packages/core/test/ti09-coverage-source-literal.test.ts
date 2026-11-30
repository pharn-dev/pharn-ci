import { describe, expect, it } from "vitest";
import { evaluateCoverageRules } from "../src/testConfig/coverageRules.js";
import { type CoverageSettings, readCoverageConfig } from "../src/testConfig/readCoverage.js";

// CORE-405 review fix (supervisor risk G3-1): coverage.py reads `[run] source` entries literally, so a head entry
// holding `*` or `?` must not count as covering the base entry it replaces.

function settingsOf(text: string): CoverageSettings {
  const outcome = readCoverageConfig("coveragerc", text);
  if (!("settings" in outcome)) throw new Error(`refused: ${outcome.refused}`);
  return outcome.settings;
}

const rc = (source: string): string => `[run]\nsource =\n${source}\n`;

describe("[run] source entries are literal", () => {
  it("a dropped lib replaced by l* or li? is narrowed (block)", () => {
    for (const glob of ["l*", "li?", "*"]) {
      const findings = evaluateCoverageRules(
        settingsOf(rc("    src\n    lib")),
        settingsOf(rc(`    src\n    ${glob}`)),
        "block",
      );
      expect(findings, glob).toHaveLength(1);
      expect(findings[0]?.severity, glob).toBe("block");
      expect(findings[0]?.detail, glob).toContain("source narrowed");
    }
  });

  it("an unchanged glob-looking entry gives nothing, and a gained one alone only warns", () => {
    expect(
      evaluateCoverageRules(settingsOf(rc("    src\n    l*")), settingsOf(rc("    src\n    l*")), "block"),
    ).toEqual([]);
    const gained = evaluateCoverageRules(settingsOf(rc("    src")), settingsOf(rc("    src\n    l*")), "block");
    expect(gained.map((finding) => finding.severity)).toEqual(["warn"]);
  });

  it("a dropped entry still covered by its parent directory gives nothing", () => {
    expect(evaluateCoverageRules(settingsOf(rc("    src\n    src/lib")), settingsOf(rc("    src")), "block")).toEqual(
      [],
    );
  });
});
