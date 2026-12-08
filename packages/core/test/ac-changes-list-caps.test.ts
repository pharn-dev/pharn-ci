import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// changes-list (CORE-466), AC-4: the CORE-465 caps on `changes`: 3000 files, 1000 ranges and 1000 hunks per file, paths
// over 4096 UTF-16 code units left out, and the 2 MiB budget on the UTF-8 bytes of JSON.stringify(changes, null, 2), with
// files kept in diff order up to the first one that does not fit. Every diff is generated here, so no long line is
// committed. check() (through text-coverage.ts) is loaded inside the test body: the test is written before the build
// adds `changes`.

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

const BUDGET = 2_097_152;

/** The serialized size of a `changes` object: the UTF-8 bytes of its two-space indented JSON. */
const size = (changes: unknown) => Buffer.byteLength(JSON.stringify(changes, null, 2), "utf8");

/** A path exactly `units` UTF-16 code units long. */
const pathOf = (units: number, tag: string) => `${tag}/${"a".repeat(units - tag.length - 5)}.txt`;

/** The diff of a file created with one line. */
const created = (path: string) =>
  [
    `diff --git a/${path} b/${path}`,
    "new file mode 100644",
    "index 0000000..1111111",
    "--- /dev/null",
    `+++ b/${path}`,
    "@@ -0,0 +1 @@",
    "+one line",
  ].join("\n");

/** The changes entry of a file created with one line. */
const createdEntry = (path: string): ChangedFile => ({
  path,
  status: "added",
  addedLines: [[1, 1]],
  hunks: [{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 1 }],
});

const modifiedHeader = (path: string) => [
  `diff --git a/${path} b/${path}`,
  "index 1111111..2222222 100644",
  `--- a/${path}`,
  `+++ b/${path}`,
];

const diffText = (parts: string[]) => `${parts.join("\n")}\n`;

describe("the caps on changes (CORE-466)", { timeout: 300_000 }, () => {
  it("AC-4: the file cap, the per-file range and hunk caps, the path cap and the size budget each cut changes as CORE-465 fixed, and a small diff sets no cap key", async () => {
    const { check } = await import("./text-coverage.js");
    const run = (text: string, repoFiles: string[] = []) => {
      const report = check({
        version: "0.1.0",
        coverage: { text: "SF:src/z.js\nDA:1,1\nend_of_record\n", format: "lcov" },
        diff: { text },
        threshold: null,
        repoFiles: ["src/z.js", ...repoFiles],
      });
      expectValidReport(report);
      return report;
    };
    const withLinesTruncated = (files: ChangedFile[]) => files.filter((f) => Object.hasOwn(f, "linesTruncated"));

    // (a) 3001 files, each created with one line.
    const pathsA = Array.from({ length: 3001 }, (_, i) => `many/file-${String(i).padStart(4, "0")}.txt`);
    const a = changesOf(run(diffText(pathsA.map(created))));
    expect(a?.files.length, "(a) files").toBe(3000);
    expect(
      a?.files.map((f) => f.path),
      "(a) the first 3000 files in diff order",
    ).toEqual(pathsA.slice(0, 3000));
    expect(a?.truncated, "(a) truncated").toBe(1);
    expect(withLinesTruncated(a?.files ?? []), "(a) no linesTruncated").toEqual([]);

    // (b) one file with 1001 hunks, each adding one line, no two added lines adjacent.
    const linesB = Array.from({ length: 1001 }, (_, j) => 1 + 3 * j);
    const headersB = linesB.map((line, j) => ({ oldStart: line - j - 1, oldLines: 0, newStart: line, newLines: 1 }));
    const bodyB = headersB.flatMap((h, j) => [`@@ -${h.oldStart},0 +${h.newStart},1 @@`, `+added line ${String(j)}`]);
    const b = changesOf(run(diffText([...modifiedHeader("src/hunks.js"), ...bodyB])));
    expect(b?.files.length, "(b) one file").toBe(1);
    const entryB = b?.files[0];
    expect(entryB?.hunks, "(b) the first 1000 hunk headers").toEqual(headersB.slice(0, 1000));
    expect(entryB?.addedLines, "(b) the first 1000 ranges").toEqual(linesB.slice(0, 1000).map((n) => [n, n]));
    expect(entryB?.linesTruncated, "(b) linesTruncated").toBe(true);
    expect(Object.hasOwn(b ?? {}, "truncated"), "(b) no truncated key").toBe(false);

    // (c) one file whose single hunk adds 1001 lines with a context line between every two of them.
    const bodyC = Array.from({ length: 2001 }, (_, k) =>
      k % 2 === 0 ? `+added ${String(k)}` : ` context ${String(k)}`,
    );
    const c = changesOf(run(diffText([...modifiedHeader("src/spread.js"), "@@ -1,1000 +1,2001 @@", ...bodyC])));
    expect(c?.files.length, "(c) one file").toBe(1);
    const entryC = c?.files[0];
    const linesC = Array.from({ length: 1000 }, (_, i) => 1 + 2 * i);
    expect(entryC?.addedLines, "(c) the first 1000 ranges").toEqual(linesC.map((n) => [n, n]));
    expect(entryC?.hunks, "(c) the one hunk").toEqual([{ oldStart: 1, oldLines: 1000, newStart: 1, newLines: 2001 }]);
    expect(entryC?.linesTruncated, "(c) linesTruncated").toBe(true);

    // (d) paths of 10, 4097 and 4096 code units, then a rename whose old path is 4097 code units long.
    const p10 = "src/ab.txt";
    const p4097 = pathOf(4097, "long");
    const p4096 = pathOf(4096, "edge");
    const old4097 = pathOf(4097, "olds");
    expect([p10.length, p4097.length, p4096.length, old4097.length], "(d) the path lengths").toEqual([
      10, 4097, 4096, 4097,
    ]);
    const rename = [
      `diff --git a/${old4097} b/src/short.ts`,
      "similarity index 90%",
      `rename from ${old4097}`,
      "rename to src/short.ts",
      "index 1a2b3c4..5d6e7f8 100644",
      `--- a/${old4097}`,
      "+++ b/src/short.ts",
      "@@ -1,1 +1,2 @@",
      " export const kept = 1;",
      "+export const added = 2;",
    ].join("\n");
    const d = changesOf(run(diffText([created(p10), created(p4097), created(p4096), rename])));
    expect(
      d?.files.map((f) => f.path),
      "(d) the 10-unit and the 4096-unit paths, in that order",
    ).toEqual([p10, p4096]);
    expect(d?.truncated, "(d) truncated").toBe(2);

    // (e) 600 files under 4000-character paths, then one file under a 10-character path.
    const pathsE = Array.from({ length: 600 }, (_, i) => pathOf(4000, `e${String(i).padStart(3, "0")}`));
    const shortE = "src/zz.txt";
    const e = changesOf(run(diffText([...pathsE, shortE].map(created))));
    const k = e?.files.length ?? -1;
    expect(k, "(e) some files are listed").toBeGreaterThan(0);
    expect(k, "(e) fewer than 600 files are listed").toBeLessThan(600);
    expect(
      e?.files.map((f) => f.path),
      "(e) the first k files in diff order",
    ).toEqual(pathsE.slice(0, k));
    expect(size(e), "(e) the serialized size is within the budget").toBeLessThanOrEqual(BUDGET);
    expect(e?.truncated, "(e) truncated").toBe(601 - k);
    const next = { files: [...(e?.files ?? []), createdEntry(pathsE[k] as string)], truncated: 601 - k - 1 };
    expect(size(next), "(e) file k+1 does not fit").toBeGreaterThan(BUDGET);
    expect(
      e?.files.map((f) => f.path),
      "(e) the short-path file is not listed",
    ).not.toContain(shortE);

    // (f) two files, each created with one line under a short path.
    const f = changesOf(run(diffText([created("src/f1.txt"), created("src/f2.txt")])));
    expect(f?.files, "(f) both files").toEqual([createdEntry("src/f1.txt"), createdEntry("src/f2.txt")]);
    expect(Object.hasOwn(f ?? {}, "truncated"), "(f) no truncated key").toBe(false);
    expect(withLinesTruncated(f?.files ?? []), "(f) no linesTruncated").toEqual([]);
  });
});
