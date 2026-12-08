import { describe, expect, it } from "vitest";
import { readDiffChunks } from "../src/chunkInputs.js";
import { type DiffFile, MAX_HUNK_HEADERS, parseUnifiedDiff } from "../src/diff/unified.js";

// CORE-466: the reader keeps the four numbers of each hunk header, for every file and every status, with no option.

const header = (path: string, ...hunks: string[]): string =>
  [`diff --git a/${path} b/${path}`, `--- a/${path}`, `+++ b/${path}`, ...hunks].join("\n");

const only = (text: string, options = {}): DiffFile => parseUnifiedDiff(text, options)[0] as DiffFile;

async function* chunksOf(text: string): AsyncIterable<string> {
  for (let i = 0; i < text.length; i += 7) yield text.slice(i, i + 7);
}

describe("hunkHeaders: the numbers of each hunk header as written", () => {
  it("keeps the raw header, a missing count being 1, and not the clamped cursors", () => {
    const file = only(header("a.ts", "@@ -0,0 +1,3 @@\n+a\n+b\n+c", "@@ -7 +9 @@\n-x\n+y"));
    expect(file.hunkHeaders).toEqual([
      { oldStart: 0, oldLines: 0, newStart: 1, newLines: 3 },
      { oldStart: 7, oldLines: 1, newStart: 9, newLines: 1 },
    ]);
    expect(file.hunkHeadersCut).toBeUndefined();
  });

  it("keeps headers for added, modified, renamed and deleted files, and none for a binary file or a pure rename", () => {
    const text = [
      "diff --git a/n.ts b/n.ts\nnew file mode 100644\n--- /dev/null\n+++ b/n.ts\n@@ -0,0 +1 @@\n+a",
      "diff --git a/m.ts b/m.ts\n--- a/m.ts\n+++ b/m.ts\n@@ -2,0 +3,2 @@\n+a\n+b",
      "diff --git a/o.ts b/p.ts\nrename from o.ts\nrename to p.ts\n--- a/o.ts\n+++ b/p.ts\n@@ -1 +1 @@\n-a\n+b",
      "diff --git a/d.ts b/d.ts\ndeleted file mode 100644\n--- a/d.ts\n+++ /dev/null\n@@ -1,3 +0,0 @@\n-a\n-b\n-c",
      "diff --git a/i.png b/i.png\nnew file mode 100644\nBinary files /dev/null and b/i.png differ",
      "diff --git a/q.ts b/r.ts\nsimilarity index 100%\nrename from q.ts\nrename to r.ts",
    ].join("\n");
    const files = parseUnifiedDiff(text);
    expect(files.map((f) => [f.path, f.status, f.hunkHeaders])).toEqual([
      ["n.ts", "added", [{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 1 }]],
      ["m.ts", "modified", [{ oldStart: 2, oldLines: 0, newStart: 3, newLines: 2 }]],
      ["p.ts", "renamed", [{ oldStart: 1, oldLines: 1, newStart: 1, newLines: 1 }]],
      ["d.ts", "deleted", [{ oldStart: 1, oldLines: 3, newStart: 0, newLines: 0 }]],
      ["i.png", "added", []],
      ["r.ts", "renamed", []],
    ]);
  });

  it("keeps 1000 headers of 1001 and marks the file", () => {
    const hunks = Array.from({ length: MAX_HUNK_HEADERS + 1 }, (_, i) => `@@ -${i + 1},0 +${i + 1} @@\n+x`);
    const file = only(header("big.ts", ...hunks));
    expect(file.hunkHeaders).toHaveLength(MAX_HUNK_HEADERS);
    expect(file.hunkHeaders?.[MAX_HUNK_HEADERS - 1]).toEqual({
      oldStart: MAX_HUNK_HEADERS,
      oldLines: 0,
      newStart: MAX_HUNK_HEADERS,
      newLines: 1,
    });
    expect(file.hunkHeadersCut).toBe(true);
    const exact = only(header("exact.ts", ...hunks.slice(0, MAX_HUNK_HEADERS)));
    expect(exact.hunkHeaders).toHaveLength(MAX_HUNK_HEADERS);
    expect(exact.hunkHeadersCut).toBeUndefined();
  });

  it("ends the kept list at the first header with an unsafe number, with no mark", () => {
    const unsafe = "9999999999999999999999";
    const five = [1, 2, 3, 4, 5].map((n) => (n === 3 ? `@@ -${unsafe},1 +3 @@\n+x` : `@@ -${n},0 +${n} @@\n+x`));
    const file = only(header("u.ts", ...five));
    expect(file.hunkHeaders).toEqual([
      { oldStart: 1, oldLines: 0, newStart: 1, newLines: 1 },
      { oldStart: 2, oldLines: 0, newStart: 2, newLines: 1 },
    ]);
    expect(file.hunkHeadersCut).toBeUndefined();
  });

  it("marks a file with more than 1000 headers even when an unsafe one came first", () => {
    const hunks = Array.from({ length: MAX_HUNK_HEADERS + 1 }, (_, i) =>
      i === 4 ? `@@ -9999999999999999999999 +5 @@\n+x` : `@@ -${i + 1},0 +${i + 1} @@\n+x`,
    );
    const file = only(header("u.ts", ...hunks));
    expect(file.hunkHeaders).toHaveLength(4);
    expect(file.hunkHeadersCut).toBe(true);
  });

  it("gives the same entries through readDiffChunks as through parseUnifiedDiff", async () => {
    const text = `${header("a.ts", "@@ -1,2 +1,3 @@\n a\n+b\n c")}\n${header("b.ts", "@@ -4 +4,2 @@\n-x\n+y\n+z")}\n`;
    // Both keep the text of test-integrity files with their default selection, so the entries are equal as a whole.
    const viaChunks = await readDiffChunks(chunksOf(text));
    expect(viaChunks).toEqual(
      parseUnifiedDiff(text, { keepText: () => true, keepAddedText: () => true, priorityAddedText: () => false }),
    );
    expect(viaChunks.map((f) => f.hunkHeaders)).toEqual([
      [{ oldStart: 1, oldLines: 2, newStart: 1, newLines: 3 }],
      [{ oldStart: 4, oldLines: 1, newStart: 4, newLines: 2 }],
    ]);
  });

  it("leaves newRanges and newRangesCut as they were, and newRanges the last key", () => {
    const text = header("a.py", "@@ -1,2 +1,3 @@\n a\n+b\n c", "@@ -9 +10,0 @@\n-x");
    const plain = only(text);
    const asked = only(text, { keepRanges: () => true });
    expect(plain.newRanges).toBeUndefined();
    expect(asked.newRanges).toEqual([
      { start: 1, count: 3 },
      { start: 10, count: 0 },
    ]);
    expect(asked.newRangesCut).toBeUndefined();
    expect(Object.keys(asked).at(-1)).toBe("newRanges");
    expect(asked.hunkHeaders).toEqual(plain.hunkHeaders);
  });
});
