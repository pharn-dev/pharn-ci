import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// changes-list (CORE-466), AC-1: every status of a changed file gives one `changes.files` entry with exactly the keys the
// CORE-465 shape names, from the whole diff, also for a file the coverage report does not know. check() (through
// text-coverage.ts) is loaded and the fixtures under fixtures/changes/ are read inside the test body: the test is written
// before the build adds `changes` and writes the fixtures.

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

/** Each fixture diff, the lines its text must hold (the SPEC's Given), and the one entry its report lists. */
const CASES: Array<{ name: string; given: string[]; entry: ChangedFile }> = [
  {
    name: "added",
    given: ["+++ b/src/new.js", "@@ -0,0 +1,3 @@"],
    entry: {
      path: "src/new.js",
      status: "added",
      addedLines: [[1, 3]],
      hunks: [{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 3 }],
    },
  },
  {
    name: "modified",
    given: ["+++ b/src/math.js", "@@ -3,2 +3,8 @@"],
    entry: {
      path: "src/math.js",
      status: "modified",
      addedLines: [[4, 9]],
      hunks: [{ oldStart: 3, oldLines: 2, newStart: 3, newLines: 8 }],
    },
  },
  {
    name: "rename-edited",
    given: ["rename from src/a.ts", "rename to src/b.ts", "@@ -1,3 +1,4 @@"],
    entry: {
      path: "src/b.ts",
      oldPath: "src/a.ts",
      status: "renamed",
      addedLines: [[2, 2]],
      hunks: [{ oldStart: 1, oldLines: 3, newStart: 1, newLines: 4 }],
    },
  },
  {
    name: "rename-pure",
    given: ["rename from src/a.ts", "rename to src/b.ts"],
    entry: { path: "src/b.ts", oldPath: "src/a.ts", status: "renamed", addedLines: [], hunks: [] },
  },
  {
    name: "deleted",
    given: ["--- a/old.txt", "@@ -1,3 +0,0 @@"],
    entry: {
      path: "old.txt",
      status: "deleted",
      addedLines: [],
      hunks: [{ oldStart: 1, oldLines: 3, newStart: 0, newLines: 0 }],
    },
  },
  {
    name: "binary",
    given: ["Binary files /dev/null and b/logo.png differ"],
    entry: { path: "logo.png", status: "added", binary: true, addedLines: [], hunks: [] },
  },
  {
    name: "unknown-to-coverage",
    given: ["+++ b/db/migrations/0001_init.sql", "@@ -0,0 +1,2 @@"],
    entry: {
      path: "db/migrations/0001_init.sql",
      status: "added",
      addedLines: [[1, 2]],
      hunks: [{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 2 }],
    },
  },
];

describe("changes lists every status of a changed file (CORE-466)", { timeout: 60_000 }, () => {
  it("AC-1: each of the seven fixture diffs gives exactly one changes entry with only the keys of its status, and the file unknown to coverage is listed in changes but not in diffCoverage", async () => {
    const { check } = await import("./text-coverage.js");
    const coverage = read("fixtures/changes/math.info");
    expect(coverage, "math.info names src/math.js").toContain("SF:src/math.js");
    const repoFiles = read("fixtures/changes/files.txt").trim().split("\n");

    for (const { name, given, entry } of CASES) {
      const text = read(`fixtures/changes/${name}.diff`);
      for (const line of given) expect(text, `${name}.diff holds ${line}`).toContain(line);
      if (name === "rename-pure") expect(text, "rename-pure.diff has no hunk").not.toContain("@@");

      const report = check({
        version: "0.1.0",
        coverage: { text: coverage, format: "lcov" },
        diff: { text },
        threshold: null,
        repoFiles,
      });
      const changes = changesOf(report);
      expect(changes, `${name}: changes`).toStrictEqual({ files: [entry] });
      expect(Object.keys(changes ?? {}), `${name}: changes keys`).toEqual(["files"]);
      expect(Object.keys(changes?.files[0] ?? {}).sort(), `${name}: entry keys`).toEqual(Object.keys(entry).sort());

      if (name === "unknown-to-coverage") {
        const covered = (report.diffCoverage?.files ?? []).map((f) => f.path);
        expect(covered, "diffCoverage has no entry for the migration").not.toContain("db/migrations/0001_init.sql");
      }
      expectValidReport(report);
    }
  });
});
