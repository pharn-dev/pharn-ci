import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readDiffChunks } from "../src/chunkInputs.js";
import { createUnifiedDiffReader, type DiffFile, MAX_KEPT_LINES, parseUnifiedDiff } from "../src/diff/unified.js";
import { keepPythonSourceRanges } from "../src/signals/pythonSourceFiles.js";

// CORE-643: the `keepRanges` option of the diff reader and the opt-in `pythonSourceRanges` of readDiffChunks.

const FIXTURES = fileURLToPath(new URL("../../../fixtures/", import.meta.url));

const keepAll = () => true;
const read = (text: string, keepRanges: (f: { path: string; oldPath: string }) => boolean = keepAll) =>
  parseUnifiedDiff(text, { keepRanges });
const entry = (files: DiffFile[], path: string) => files.find((file) => file.path === path) as DiffFile;

describe("keepRanges: the raw new-side range of each hunk header", () => {
  it("records the raw start and count, a bare +N as count 1, +N,0 as count 0", () => {
    const files = read(
      [
        "diff --git a/a.py b/a.py",
        "--- a/a.py",
        "+++ b/a.py",
        "@@ -4,0 +5 @@",
        "+x",
        "@@ -9 +11,0 @@",
        "-y",
        "@@ -20,2 +21,3 @@",
        " c",
        "+d",
        "+e",
        " f",
        "",
      ].join("\n"),
    );
    expect(entry(files, "a.py").newRanges).toEqual([
      { start: 5, count: 1 },
      { start: 11, count: 0 },
      { start: 21, count: 3 },
    ]);
    expect(entry(files, "a.py").newRangesCut).toBeUndefined();
  });

  it("gives an added file its range, a rename with no hunk an empty list, and a deleted file none", () => {
    const files = read(
      [
        "diff --git a/new.py b/new.py",
        "new file mode 100644",
        "--- /dev/null",
        "+++ b/new.py",
        "@@ -0,0 +1,2 @@",
        "+a",
        "+b",
        "diff --git a/old.py b/moved.py",
        "similarity index 100%",
        "rename from old.py",
        "rename to moved.py",
        "diff --git a/gone.py b/gone.py",
        "deleted file mode 100644",
        "--- a/gone.py",
        "+++ /dev/null",
        "@@ -1 +0,0 @@",
        "-x",
        "",
      ].join("\n"),
    );
    expect(entry(files, "new.py").newRanges).toEqual([{ start: 1, count: 2 }]);
    expect(entry(files, "moved.py").newRanges).toEqual([]);
    expect(entry(files, "gone.py").newRanges).toBeUndefined();
  });

  it("selects entries by the callback, and an entry it does not select equals the one read without the option", () => {
    const text = [
      "diff --git a/a.py b/a.py",
      "--- a/a.py",
      "+++ b/a.py",
      "@@ -1 +1 @@",
      "-x",
      "+y",
      "diff --git a/b.md b/b.md",
      "--- a/b.md",
      "+++ b/b.md",
      "@@ -1 +1 @@",
      "-x",
      "+y",
      "",
    ].join("\n");
    const files = read(text, (file) => file.path.endsWith(".py"));
    expect(entry(files, "a.py").newRanges).toEqual([{ start: 1, count: 1 }]);
    expect("newRanges" in entry(files, "b.md")).toBe(false);
    expect(entry(files, "b.md")).toEqual(entry(parseUnifiedDiff(text), "b.md"));
  });

  it("puts the range keys last, so an entry without them serializes as it does without the option", () => {
    const text = ["diff --git a/a.py b/a.py", "--- a/a.py", "+++ b/a.py", "@@ -1 +1 @@", "-x", "+y", ""].join("\n");
    const withRanges = read(text)[0] as DiffFile;
    expect(Object.keys(withRanges).slice(-1)).toEqual(["newRanges"]);
    const { newRanges: _dropped, ...rest } = withRanges;
    expect(JSON.stringify(rest)).toBe(JSON.stringify(parseUnifiedDiff(text)[0]));
  });

  it("keeps the first MAX_KEPT_LINES ranges and sets newRangesCut past them", () => {
    const reader = createUnifiedDiffReader({ keepRanges: keepAll });
    for (const line of ["diff --git a/a.py b/a.py", "--- a/a.py", "+++ b/a.py"]) reader.push(line);
    for (let i = 0; i < MAX_KEPT_LINES + 2; i++) {
      reader.push(`@@ -${i + 1},0 +${i + 1} @@`);
      reader.push("+x");
    }
    const [file] = reader.finish() as [DiffFile];
    expect(file.newRanges).toHaveLength(MAX_KEPT_LINES);
    expect(file.newRangesCut).toBe(true);
  });
});

async function* chunks(text: string): AsyncGenerator<string> {
  for (let i = 0; i < text.length; i += 37) yield text.slice(i, i + 37);
}

function diffFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".diff") && statSync(join(dir, name)).isFile())
    .map((name) => join(dir, name));
}

describe("readDiffChunks with pythonSourceRanges", () => {
  it("equals the reader without the option once the range keys are removed, over every .diff under fixtures/", async () => {
    const paths = diffFiles(FIXTURES);
    expect(paths.length).toBeGreaterThan(20);
    for (const path of paths) {
      const text = readFileSync(path, "utf8");
      const plain = await readDiffChunks(chunks(text));
      const asked = await readDiffChunks(chunks(text), { pythonSourceRanges: true });
      const stripped = asked.map(({ newRanges: _a, newRangesCut: _b, ...rest }) => rest);
      expect(JSON.stringify(stripped), path).toBe(JSON.stringify(plain));
      for (const file of asked) {
        if ("newRanges" in file) expect(keepPythonSourceRanges(file), `${path}: ${file.path}`).toBe(true);
      }
      for (const file of plain) expect("newRanges" in file, `${path}: no ranges by default`).toBe(false);
    }
  });

  it("gives ranges to Python source files and none to test files, Markdown or JavaScript", async () => {
    const text = [
      "diff --git a/pkg/a.py b/pkg/a.py",
      "--- a/pkg/a.py",
      "+++ b/pkg/a.py",
      "@@ -1 +1 @@",
      "-x",
      "+y",
      "diff --git a/tests/test_a.py b/tests/test_a.py",
      "--- a/tests/test_a.py",
      "+++ b/tests/test_a.py",
      "@@ -1 +1 @@",
      "-x",
      "+y",
      "diff --git a/src/a.ts b/src/a.ts",
      "--- a/src/a.ts",
      "+++ b/src/a.ts",
      "@@ -1 +1 @@",
      "-x",
      "+y",
      "",
    ].join("\n");
    const files = await readDiffChunks(chunks(text), { pythonSourceRanges: true });
    expect(entry(files, "pkg/a.py").newRanges).toEqual([{ start: 1, count: 1 }]);
    expect("newRanges" in entry(files, "tests/test_a.py")).toBe(false);
    expect("newRanges" in entry(files, "src/a.ts")).toBe(false);
  });
});
