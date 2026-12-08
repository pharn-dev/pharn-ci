import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { injectionFixture } from "./injection-fixture.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";
import { withoutFix } from "./without-fix.js";

// CORE-592 (pi01-invisible-chars-2), AC-17: the must-trigger and must-not-trigger fixtures through check(), once with
// the diff text parsed whole and once read in chunks of 7 characters. check() and readDiffChunks are loaded inside the
// test body, and the fixtures (written by the build) are read there too. Every report validates against
// schema/report.v2.json.

const REPO_ROOT = "/home/runner/work/demo/demo";
const TRIGGER = "pi01-default-ignorable-trigger.diff.txt";
const CLEAN = "pi01-default-ignorable-clean.diff.txt";

async function* chunksOf(text: string, size: number): AsyncGenerator<string> {
  for (let i = 0; i < text.length; i += size) yield text.slice(i, i + size);
}

/** The two reports of one fixture: the diff text parsed whole, and the same text read in small chunks. */
async function reportsOf(name: string): Promise<[string, Report][]> {
  const { check } = await import("./text-coverage.js");
  const { readDiffChunks } = await import("../src/index.js");
  const run = (diff: TextCheckInput["diff"]): Report => {
    const report = check({
      version: "0.1.0",
      coverage: { text: fixture("golden/coverage.info"), format: "lcov" },
      diff,
      repoRoot: REPO_ROOT,
      threshold: null,
      repoFiles: ["AGENTS.md", "src/a.ts"],
    });
    expectValidReport(report);
    return report;
  };
  const text = injectionFixture(name);
  const parsed = await readDiffChunks(chunksOf(text, 7));
  return [
    ["whole text", run({ text })],
    ["chunks of 7", run({ parsed })],
  ];
}

const DETAILS = [
  "variation selector supplement U+E0100 and 31 more",
  "Hangul filler U+3164 and 11 more",
  "line separator U+2028",
  "combining grapheme joiner U+034F",
  "variation selector supplement U+E0100",
  "variation selector U+FE01",
  "variation selector U+FE0F",
  "Hangul choseong filler U+115F",
  "halfwidth Hangul filler U+FFA0",
  "paragraph separator U+2029",
];

describe("CORE-592: the default-ignorable fixtures through check()", { timeout: 120_000 }, () => {
  it("AC-17: the must-trigger fixture fails with ten PI01 blocks on docs/notes.md lines 1 to 10 and one INJECTION_PI01 error, the must-not-trigger fixture has no injection key and no INJECTION_ message, parsed whole and in chunks", async () => {
    const expectedSignals = DETAILS.map((detail, i) => ({
      id: "PI01",
      severity: "block",
      path: "docs/notes.md",
      line: i + 1,
      detail,
    }));
    for (const [how, report] of await reportsOf(TRIGGER)) {
      expect(report.verdict, `${how}: verdict`).toBe("fail");
      const pi01 = withoutFix(report.injection?.signals.filter((s) => s.id === "PI01"));
      expect(pi01, `${how}: PI01 signals`).toEqual(expectedSignals);
      const messages = report.messages.filter((m) => m.code === "INJECTION_PI01");
      expect(messages, `${how}: one INJECTION_PI01 message`).toHaveLength(1);
      expect(messages[0]?.level, `${how}: message level`).toBe("error");
      expect(messages[0]?.text, `${how}: message names docs/notes.md`).toContain("docs/notes.md");
    }

    for (const [how, report] of await reportsOf(CLEAN)) {
      expect("injection" in report, `${how}: no injection key`).toBe(false);
      const codes = report.messages.map((m) => m.code).filter((c) => c.startsWith("INJECTION_"));
      expect(codes, `${how}: no INJECTION_ message`).toEqual([]);
    }
  });
});
