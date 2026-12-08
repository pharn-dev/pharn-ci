import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// changes-list (CORE-466), AC-2: the zero-context diff of a commit that creates NOTES.md and adds the lines 4 to 9 of
// src/math.js lists both files in `changes`, in diff order, with the raw hunk header numbers, while diff coverage still
// lists only src/math.js. check() (through text-coverage.ts) is loaded and the fixtures under fixtures/changes/ are read
// inside the test body: the test is written before the build adds `changes` and writes the fixtures.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

type Hunk = { oldStart: number; oldLines: number; newStart: number; newLines: number };
type ChangedFile = {
  path: string;
  oldPath?: string;
  status: string;
  binary?: boolean;
  addedLines: number[][];
  hunks: Hunk[];
  linesTruncated?: boolean;
};
type Changes = { files: ChangedFile[]; truncated?: number };

/** The report's top-level `changes`, read through a loose view: the report type gains it in the build. */
const changesOf = (report: object): Changes | undefined => (report as { changes?: Changes }).changes;

describe("changes lists a file diff coverage does not (CORE-466)", { timeout: 60_000 }, () => {
  it("AC-2: two-files.diff lists NOTES.md then src/math.js in changes with the zero-context hunks, while diffCoverage holds only src/math.js with line 6 uncovered", async () => {
    const { check } = await import("./text-coverage.js");
    const text = read("fixtures/changes/two-files.diff");
    expect(text, "the NOTES.md hunk header").toContain("@@ -0,0 +1,2 @@");
    expect(text, "the src/math.js hunk header").toContain("@@ -3,0 +4,6 @@");
    expect(text.indexOf("+++ b/NOTES.md"), "NOTES.md is listed first").toBeLessThan(text.indexOf("+++ b/src/math.js"));
    expect(text.indexOf("+++ b/NOTES.md"), "NOTES.md is in the diff").toBeGreaterThanOrEqual(0);

    const report = check({
      version: "0.1.0",
      coverage: { text: read("fixtures/changes/math.info"), format: "lcov" },
      diff: { text },
      threshold: null,
      repoFiles: read("fixtures/changes/files.txt").trim().split("\n"),
    });

    expect(changesOf(report)?.files).toStrictEqual([
      {
        path: "NOTES.md",
        status: "added",
        addedLines: [[1, 2]],
        hunks: [{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 2 }],
      },
      {
        path: "src/math.js",
        status: "modified",
        addedLines: [[4, 9]],
        hunks: [{ oldStart: 3, oldLines: 0, newStart: 4, newLines: 6 }],
      },
    ]);

    const covered = report.diffCoverage?.files ?? [];
    expect(
      covered.map((f) => f.path),
      "diffCoverage lists src/math.js alone",
    ).toEqual(["src/math.js"]);
    expect(covered[0]?.uncoveredLines, "line 6 alone has no hit").toEqual([6]);
    expectValidReport(report);
  });
});
