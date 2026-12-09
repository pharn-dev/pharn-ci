import { describe, expect, it } from "vitest";
import {
  buildChanges,
  MAX_CHANGED_FILES,
  MAX_CHANGED_HUNKS,
  MAX_CHANGED_PATH_UNITS,
  MAX_CHANGED_RANGES,
  MAX_CHANGES_BYTES,
  type ReportChangedFile,
} from "../src/changes.js";
import type { DiffFile } from "../src/diff/unified.js";
import { utf8ByteLength } from "../src/text.js";
import { measureGrowth } from "./growth.js";
import { expectValidReport } from "./schema.js";

// CORE-466: buildChanges on hand-built entries, the unsafe-number rule, the exact size formula and its growth.

const entry = (path: string, extra: Partial<DiffFile> = {}): DiffFile => ({
  path,
  oldPath: path,
  status: "modified",
  addedLines: [],
  hunkHeaders: [],
  ...extra,
});
const header = (n: number) => ({ oldStart: n, oldLines: 0, newStart: n, newLines: 1 });
const bytesOf = (value: unknown) => utf8ByteLength(JSON.stringify(value, null, 2));
const only = (file: DiffFile) => buildChanges([file]).files[0];

/** mulberry32 with a fixed seed, as in ac-p11-monotone.test.ts. */
function generator(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("buildChanges: one entry", () => {
  it("merges unsorted and repeated added lines into ascending ranges", () => {
    const listed = only(entry("a.ts", { addedLines: [9, 4, 5, 4, 6, 1, 9] }));
    expect(listed?.addedLines).toEqual([
      [1, 1],
      [4, 6],
      [9, 9],
    ]);
    expect(listed?.linesTruncated).toBeUndefined();
  });

  it("drops an added line of 2^53 or more, keeps the safe lines and sets no linesTruncated", () => {
    const listed = only(entry("a.ts", { addedLines: [3, 4, 2 ** 53, 2 ** 60, Number.POSITIVE_INFINITY, 0, -2, 1.5] }));
    expect(listed?.addedLines).toEqual([[3, 4]]);
    expect("linesTruncated" in (listed ?? {})).toBe(false);
  });

  it("lists only the hunk positions before an unsafe or negative one, with no linesTruncated", () => {
    for (const bad of [
      { ...header(3), newStart: 2 ** 53 },
      { ...header(3), oldLines: -1 },
      { ...header(3), newLines: 0.5 },
    ]) {
      const listed = only(entry("a.ts", { hunkHeaders: [header(1), header(2), bad, header(4)] }));
      expect(listed?.hunks).toEqual([header(1), header(2)]);
      expect("linesTruncated" in (listed ?? {})).toBe(false);
    }
  });

  it("sets linesTruncated on more than 1000 ranges, or on hunkHeadersCut", () => {
    const lines = Array.from({ length: MAX_CHANGED_RANGES + 1 }, (_, i) => 2 * i + 1);
    const cut = only(entry("a.ts", { addedLines: lines }));
    expect(cut?.addedLines).toHaveLength(MAX_CHANGED_RANGES);
    expect(cut?.linesTruncated).toBe(true);
    const exact = only(entry("a.ts", { addedLines: lines.slice(0, MAX_CHANGED_RANGES) }));
    expect(exact?.addedLines).toHaveLength(MAX_CHANGED_RANGES);
    expect("linesTruncated" in (exact ?? {})).toBe(false);
    const headers = only(entry("a.ts", { hunkHeaders: [header(1)], hunkHeadersCut: true }));
    expect(headers?.hunks).toEqual([header(1)]);
    expect(headers?.linesTruncated).toBe(true);
  });

  it("sets linesTruncated when a hand-built entry has more than 1000 safe hunk headers, and not at exactly 1000", () => {
    const headers = Array.from({ length: MAX_CHANGED_HUNKS + 1 }, (_, i) => header(2 * i + 1));
    expect(MAX_CHANGED_HUNKS).toBe(1000);
    const cut = only(entry("a.ts", { hunkHeaders: headers }));
    expect(cut?.hunks).toEqual(headers.slice(0, MAX_CHANGED_HUNKS));
    expect(cut?.linesTruncated).toBe(true);
    const exact = only(entry("a.ts", { hunkHeaders: headers.slice(0, MAX_CHANGED_HUNKS) }));
    expect(exact?.hunks).toHaveLength(MAX_CHANGED_HUNKS);
    expect("linesTruncated" in (exact ?? {})).toBe(false);
    const unsafeNext = only(
      entry("a.ts", { hunkHeaders: [...headers.slice(0, MAX_CHANGED_HUNKS), { ...header(1), newStart: 2 ** 53 }] }),
    );
    expect(unsafeNext?.hunks).toHaveLength(MAX_CHANGED_HUNKS);
    expect("linesTruncated" in (unsafeNext ?? {})).toBe(false);
  });

  it("writes oldPath only on a rename and binary only when true", () => {
    const modified = only(entry("a.ts", { oldPath: "other.ts" }));
    expect(modified && "oldPath" in modified).toBe(false);
    const renamed = only(entry("b.ts", { oldPath: "a.ts", status: "renamed" }));
    expect(renamed?.oldPath).toBe("a.ts");
    expect(Object.keys(renamed ?? {})).toEqual(["path", "oldPath", "status", "addedLines", "hunks"]);
    const binary = only(entry("i.png", { binary: true }));
    expect(Object.keys(binary ?? {})).toEqual(["path", "status", "binary", "addedLines", "hunks"]);
    expect("binary" in (only(entry("a.ts")) ?? {})).toBe(false);
  });

  it("lists no hunk for an entry without hunkHeaders, and no range for a deleted file", () => {
    const { hunkHeaders: _none, ...bare } = entry("a.ts", { addedLines: [1] });
    expect(only(bare as DiffFile)?.hunks).toEqual([]);
    expect(only(entry("d.ts", { status: "deleted", addedLines: [1, 2] }))?.addedLines).toEqual([]);
  });

  it("never reads a text field", () => {
    const listed = only(
      entry("a.ts", {
        addedLines: [1],
        hunks: [{ oldStart: 1, newStart: 1, added: [{ line: 1, text: "SECRET-WORD" }], removed: [] }],
        addedText: [{ line: 1, text: "SECRET-WORD" }],
      }),
    );
    expect(JSON.stringify(listed)).not.toContain("SECRET-WORD");
  });
});

describe("buildChanges: the caps", () => {
  it("skips a path over 4096 units and a rename's old path over it, counting both in truncated only", () => {
    const long = "x".repeat(MAX_CHANGED_PATH_UNITS + 1);
    const result = buildChanges([
      entry(long),
      entry("ok.ts"),
      entry("new.ts", { oldPath: long, status: "renamed" }),
      entry("y".repeat(MAX_CHANGED_PATH_UNITS)),
    ]);
    expect(result.files.map((f) => f.path.length)).toEqual([5, MAX_CHANGED_PATH_UNITS]);
    expect(result.truncated).toBe(2);
  });

  it("lists at most 3000 files and counts the rest", () => {
    const result = buildChanges(Array.from({ length: MAX_CHANGED_FILES + 5 }, (_, i) => entry(`f${i}.ts`)));
    expect(result.files).toHaveLength(MAX_CHANGED_FILES);
    expect(result.truncated).toBe(5);
    expect("truncated" in buildChanges([entry("a.ts")])).toBe(false);
  });

  it("stops at the first file that does not fit the 2 MiB budget and keeps every earlier one", () => {
    const files = Array.from({ length: 2400 }, (_, i) =>
      entry(`src/${"d".repeat(60)}/file-${i}.ts`, {
        addedLines: Array.from({ length: 12 }, (_, k) => 20 * k + 1 + i),
        hunkHeaders: [header(1), header(40), header(80)],
      }),
    );
    const result = buildChanges(files);
    expect(result.files.length).toBeLessThan(files.length);
    expect(result.files).toEqual(buildChanges(files.slice(0, result.files.length)).files);
    expect(result.truncated).toBe(files.length - result.files.length);
    expect(bytesOf(result)).toBeLessThanOrEqual(MAX_CHANGES_BYTES);
    // The next file, serialized after the listed ones with the count that would then be left out, does not fit.
    const next = buildChanges([files[result.files.length] as DiffFile]).files[0] as ReportChangedFile;
    const oneMore = { files: [...result.files, next], truncated: (result.truncated ?? 0) - 1 };
    expect(bytesOf(oneMore.truncated === 0 ? { files: oneMore.files } : oneMore)).toBeGreaterThan(MAX_CHANGES_BYTES);
  });
});

describe("buildChanges: the size formula", () => {
  const paths = [
    "plain.ts",
    "café/日本.ts",
    "emoji/\u{1f600}\u{1f4a9}.ts",
    "lone/\ud800surrogate.ts",
    "lone/\udc00low.ts",
    'quote"back\\slash.ts',
    "ctl/\u0000\u001f\u007f\n\t.ts",
    "sep/  .ts",
  ];

  it("equals the real serialized size, byte for byte, on edge shapes and on a fixed seed", () => {
    const next = generator(466);
    const shapes: DiffFile[] = paths.map((path, i) =>
      entry(path, { addedLines: [i + 1, i + 2, 50 + i], hunkHeaders: [header(i + 1)] }),
    );
    for (let i = 0; i < 40; i++) {
      const lines = Array.from({ length: Math.floor(next() * 30) }, () => 1 + Math.floor(next() * 5000));
      shapes.push(
        entry(`gen/${Math.floor(next() * 1e6)}/${paths[Math.floor(next() * paths.length)]}`, {
          addedLines: lines,
          hunkHeaders: Array.from({ length: Math.floor(next() * 5) }, () => header(Math.floor(next() * 1e6))),
          status: next() < 0.2 ? "added" : "modified",
        }),
      );
    }
    for (const count of [1, 2, 7, shapes.length]) {
      const result = buildChanges(shapes.slice(0, count));
      expect(result.files).toHaveLength(count);
      expect(bytesOf(result)).toBe(
        bytesOf({ files: [] }) +
          result.files.reduce(
            (sum, file, k) => sum + bytesOf({ files: [file] }) - bytesOf({ files: [] }) - (k === 0 ? 0 : 2),
            0,
          ),
      );
    }
    // With `truncated`: 3 files over the cap of 2 listed through a path skip.
    const skipped = buildChanges([...shapes.slice(0, 3), entry("z".repeat(MAX_CHANGED_PATH_UNITS + 1))]);
    expect(skipped.truncated).toBe(1);
    expect(bytesOf(skipped)).toBe(
      bytesOf({ files: skipped.files }) + (bytesOf({ files: [], truncated: 1 }) - bytesOf({ files: [] })),
    );
  });
});

describe("buildChanges: in a report", () => {
  it("is valid in the schema, from check(), for a diff with a header number past 2^53", async () => {
    const { check } = await import("./text-coverage.js");
    const report = check({
      version: "0.1.0",
      coverage: { text: "", format: "lcov" },
      diff: {
        text: "diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -1 +1 @@\n-a\n+b\n@@ -99999999999999999999 +5 @@\n+x\n",
      },
      threshold: null,
      repoFiles: ["a.ts"],
    });
    expectValidReport(report);
    expect(report.changes?.files[0]?.hunks).toEqual([{ oldStart: 1, oldLines: 1, newStart: 1, newLines: 1 }]);
    // The added lines of the later hunk are still listed: only `hunks` stops at the unsafe header (CORE-466, G1-2).
    expect(report.changes?.files[0]?.addedLines).toEqual([
      [1, 1],
      [5, 5],
    ]);
  });
});

describe("buildChanges: growth", () => {
  it("doubling the file count about doubles the work", async () => {
    const make = (n: number) =>
      Array.from({ length: n }, (_, i) =>
        entry(`src/module-${i}.ts`, { addedLines: [1, 2, 3, 9], hunkHeaders: [header(1)] }),
      );
    const small = make(400);
    const large = make(1600);
    expect(buildChanges(small).files).toHaveLength(400);
    expect(buildChanges(large).files).toHaveLength(1600);
    const growth = await measureGrowth(
      () => buildChanges(small),
      () => buildChanges(large),
    );
    expect(growth.ratio, `1600 vs 400 files: ${growth.detail}`).toBeLessThan(8);
  }, 300_000);
});
