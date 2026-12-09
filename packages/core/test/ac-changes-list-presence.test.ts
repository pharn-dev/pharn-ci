import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// changes-list (CORE-466), AC-7: `changes` is present whenever the diff was read (an empty diff included, and also
// when the coverage file is missing), absent when the diff is unavailable, and computed before any coverage exclusion.
// check() (through text-coverage.ts) is loaded and the fixtures under fixtures/changes/ are read inside the test body:
// the test is written before the build adds `changes` and writes the fixtures.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

type Hunk = { oldStart: number; oldLines: number; newStart: number; newLines: number };
type ChangedFile = { path: string; status: string; addedLines: number[][]; hunks: Hunk[] };
type Changes = { files: ChangedFile[]; truncated?: number };

/** The report's top-level `changes`, read through a loose view: the report type gains it in the build. */
const changesOf = (report: object): Changes | undefined => (report as { changes?: Changes }).changes;

describe("when changes is present (CORE-466)", { timeout: 60_000 }, () => {
  it("AC-7: an empty diff gives { files: [] }, an unavailable diff gives no changes key, a missing coverage file still lists both files, and a coverage exclusion leaves changes whole", async () => {
    const { check } = await import("./text-coverage.js");
    const twoFiles = read("fixtures/changes/two-files.diff");
    const mathInfo = read("fixtures/changes/math.info");
    const repoFiles = read("fixtures/changes/files.txt").trim().split("\n");
    const base = { version: "0.1.0", threshold: null, repoFiles };

    const empty = check({ ...base, coverage: { text: mathInfo, format: "lcov" }, diff: { text: "" } });
    expect(changesOf(empty), "the empty diff").toStrictEqual({ files: [] });
    expectValidReport(empty);

    const unavailable = check({
      ...base,
      coverage: { text: mathInfo, format: "lcov" },
      diff: { unavailable: "the base commit could not be read" },
    });
    expect(Object.hasOwn(unavailable, "changes"), "the unavailable diff has no changes key").toBe(false);
    expect(
      unavailable.messages.map((m) => m.code),
      "the unavailable diff's messages",
    ).toContain("DIFF_UNAVAILABLE");
    expectValidReport(unavailable);

    const missing = check({ ...base, coverage: { missingFile: "coverage/lcov.info" }, diff: { text: twoFiles } });
    expect(
      changesOf(missing)?.files.map((f) => f.path),
      "the missing coverage file",
    ).toEqual(["NOTES.md", "src/math.js"]);
    expectValidReport(missing);

    const whole = check({ ...base, coverage: { text: mathInfo, format: "lcov" }, diff: { text: twoFiles } });
    const excluded = check({
      ...base,
      coverage: { text: mathInfo, format: "lcov" },
      diff: { text: twoFiles },
      exclude: ["src/**"],
    });
    expect(changesOf(whole)?.files, "the diff gives two entries").toHaveLength(2);
    expect(changesOf(excluded)?.files, "the exclude list leaves changes whole").toStrictEqual(changesOf(whole)?.files);
    expect(
      (excluded.diffCoverage?.files ?? []).map((f) => f.path),
      "diffCoverage leaves src/math.js out",
    ).not.toContain("src/math.js");
    expectValidReport(whole);
    expectValidReport(excluded);
  });
});
