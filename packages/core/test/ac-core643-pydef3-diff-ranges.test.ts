import { describe, expect, it } from "vitest";

// CORE-643, AC-19. readDiffChunks and parseUnifiedDiff are loaded inside the test body: the AC test is written before
// the build adds the option that asks for line ranges, so nothing the build changes may run while this file loads.

/** One diff: pkg/mod.py with two hunks (new sides +13,0 and +30), a test file, a Markdown file, an added pkg/new.py. */
const DIFF = [
  "diff --git a/pkg/mod.py b/pkg/mod.py",
  "index 1111111..2222222 100644",
  "--- a/pkg/mod.py",
  "+++ b/pkg/mod.py",
  "@@ -14 +13,0 @@ def total(xs):",
  "-    return sum(xs)",
  "@@ -31 +30 @@ class Installer(Base):",
  "-        return self.prompt()",
  "+        return self.prompt().strip()",
  "diff --git a/tests/test_mod.py b/tests/test_mod.py",
  "index 3333333..4444444 100644",
  "--- a/tests/test_mod.py",
  "+++ b/tests/test_mod.py",
  "@@ -5,0 +6 @@ def test_mod(mocker):",
  '+    mocker.patch("pkg.mod.total")',
  "diff --git a/docs/notes.md b/docs/notes.md",
  "index 5555555..6666666 100644",
  "--- a/docs/notes.md",
  "+++ b/docs/notes.md",
  "@@ -1 +1 @@",
  "-old notes",
  "+new notes",
  "diff --git a/pkg/new.py b/pkg/new.py",
  "new file mode 100644",
  "index 0000000..7777777",
  "--- /dev/null",
  "+++ b/pkg/new.py",
  "@@ -0,0 +1,3 @@",
  "+def made():",
  "+    return 1",
  "+",
  "",
].join("\n");

async function* asAsync(items: Iterable<string>): AsyncGenerator<string> {
  for (const item of items) yield item;
}

type Entry = Record<string, unknown> & { path: string };

/** readDiffChunks called with the option that asks for the Python source files' line ranges. */
type AskForRanges = (chunks: AsyncIterable<string>, options: { pythonSourceRanges: boolean }) => Promise<unknown[]>;

describe("readDiffChunks: the new-side hunk ranges of Python source files, for a caller that asks", () => {
  it("AC-19: without the option the result equals parseUnifiedDiff's; with it only pkg/mod.py and pkg/new.py gain their hunks' first lines and counts", async () => {
    const { readDiffChunks } = await import("../src/chunkInputs.js");
    const { parseUnifiedDiff } = await import("../src/diff/unified.js");
    const { keepSignalFileText } = await import("../src/signals/signalFiles.js");
    const { injectionTextPriority, keepInjectionText } = await import("../src/injection/scan.js");
    const checkOptions = {
      keepText: keepSignalFileText(),
      keepAddedText: keepInjectionText,
      priorityAddedText: injectionTextPriority,
    };

    const today = await readDiffChunks(asAsync([DIFF]));
    expect(JSON.stringify(today), "the call as made today equals parseUnifiedDiff with check()'s options").toBe(
      JSON.stringify(parseUnifiedDiff(DIFF, checkOptions)),
    );
    const paths = (today as unknown as Entry[]).map((f) => f.path);
    expect(paths).toEqual(["pkg/mod.py", "tests/test_mod.py", "docs/notes.md", "pkg/new.py"]);

    // The option is the build's (AC-TESTS.md: ReadDiffOptions gains pythonSourceRanges), so the call is typed here.
    const readWithRanges = readDiffChunks as unknown as AskForRanges;
    const asked = (await readWithRanges(asAsync([DIFF]), { pythonSourceRanges: true })) as Entry[];
    expect(
      asked.map((f) => f.path),
      "the same entries, in the same order",
    ).toEqual(paths);

    const expected: Record<string, Array<{ start: number; count: number }>> = {
      "pkg/mod.py": [
        { start: 13, count: 0 },
        { start: 30, count: 1 },
      ],
      "pkg/new.py": [{ start: 1, count: 3 }],
    };
    asked.forEach((entry, at) => {
      const before = (today as unknown as Entry[])[at] as Entry;
      const { newRanges, ...rest } = entry;
      const ranges = expected[entry.path];
      if (ranges === undefined) {
        expect(Object.hasOwn(entry, "newRanges"), `${entry.path} carries no ranges`).toBe(false);
      } else {
        expect(newRanges, `${entry.path}: the new-side first line and count of each hunk, in order`).toEqual(ranges);
      }
      expect(JSON.stringify(rest), `${entry.path}: nothing else differs`).toBe(JSON.stringify(before));
    });
  });
});
