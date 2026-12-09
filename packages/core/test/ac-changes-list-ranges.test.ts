import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// changes-list (CORE-466), AC-3: added lines merge into inclusive ranges that context lines keep apart, and a hunk
// header with no line counts gives counts of 1. check() (through text-coverage.ts) is loaded and the fixtures under
// fixtures/changes/ are read inside the test body: the test is written before the build adds `changes` and writes the
// fixtures.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

type Hunk = { oldStart: number; oldLines: number; newStart: number; newLines: number };
type ChangedFile = { path: string; status: string; addedLines: number[][]; hunks: Hunk[] };
type Changes = { files: ChangedFile[]; truncated?: number };

/** The report's top-level `changes`, read through a loose view: the report type gains it in the build. */
const changesOf = (report: object): Changes | undefined => (report as { changes?: Changes }).changes;

describe("changes merges added lines into ranges (CORE-466)", { timeout: 60_000 }, () => {
  it("AC-3: ranges.diff gives addedLines [[4, 6], [9, 9]] with its one hunk, and no-counts.diff gives counts of 1 and [[7, 7]]", async () => {
    const { check } = await import("./text-coverage.js");
    const run = (name: string) => {
      const text = read(`fixtures/changes/${name}.diff`);
      const report = check({
        version: "0.1.0",
        coverage: { text: "SF:src/math.js\nDA:1,1\nend_of_record\n", format: "lcov" },
        diff: { text },
        threshold: null,
        repoFiles: ["src/list.js", "src/math.js", "src/one.js"],
      });
      expectValidReport(report);
      return { text, report };
    };

    const ranges = run("ranges");
    expect(ranges.text, "ranges.diff's hunk header").toContain("@@ -3,4 +3,8 @@");
    expect(ranges.text, "ranges.diff changes src/list.js").toContain("+++ b/src/list.js");
    const first = changesOf(ranges.report)?.files;
    expect(first, "ranges.diff lists one file").toHaveLength(1);
    expect(first?.[0]?.addedLines).toEqual([
      [4, 6],
      [9, 9],
    ]);
    expect(first?.[0]?.hunks).toEqual([{ oldStart: 3, oldLines: 4, newStart: 3, newLines: 8 }]);

    const noCounts = run("no-counts");
    expect(noCounts.text, "no-counts.diff's hunk header").toContain("@@ -7 +7 @@");
    expect(noCounts.text, "no-counts.diff changes src/one.js").toContain("+++ b/src/one.js");
    const second = changesOf(noCounts.report)?.files;
    expect(second, "no-counts.diff lists one file").toHaveLength(1);
    expect(second?.[0]?.hunks).toEqual([{ oldStart: 7, oldLines: 1, newStart: 7, newLines: 1 }]);
    expect(second?.[0]?.addedLines).toEqual([[7, 7]]);
  });
});
