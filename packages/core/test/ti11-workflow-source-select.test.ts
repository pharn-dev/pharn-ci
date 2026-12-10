import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import type { TestSources } from "../src/testSources.js";
import { mergeWorkflowSources, selectWorkflowSourcePaths } from "../src/workflowSources.js";

// CORE-622. Which workflow files are read for TI11's path filters, and how their copies join the test sources.

const entry = (status: DiffFile["status"], path: string, oldPath = path, extra: Partial<DiffFile> = {}): DiffFile => ({
  path,
  oldPath,
  status,
  addedLines: [],
  ...extra,
});

describe("selectWorkflowSourcePaths", () => {
  it("selects added, modified and renamed workflows, the base side at the old path and none for an added one", () => {
    const diff = [
      entry("added", ".github/workflows/new.yml"),
      entry("modified", ".github/workflows/ci.yaml"),
      entry("renamed", ".github/workflows/tests.yml", ".github/workflows/ci-old.yml"),
    ];
    expect(selectWorkflowSourcePaths(diff)).toEqual({
      base: [".github/workflows/ci-old.yml", ".github/workflows/ci.yaml"],
      head: [".github/workflows/ci.yaml", ".github/workflows/new.yml", ".github/workflows/tests.yml"],
    });
  });

  it("does not select a nested workflow directory, a file directly under .github or a binary entry, and reads a deleted workflow's merge-base copy only", () => {
    const diff = [
      entry("modified", ".github/workflows/sub/ci.yml"),
      entry("modified", ".github/ci.yml"),
      entry("modified", ".github/workflows/readme.md"),
      entry("deleted", ".github/workflows/gone.yml"),
      entry("modified", ".github/workflows/bin.yml", ".github/workflows/bin.yml", { binary: true }),
    ];
    // CORE-426: a deleted workflow is judged from its merge-base copy, so its base path is selected (and no head path).
    expect(selectWorkflowSourcePaths(diff)).toEqual({ base: [".github/workflows/gone.yml"], head: [] });
  });

  it("de-duplicates and sorts in code-unit order whatever the entry order", () => {
    const diff = [entry("modified", ".github/workflows/b.yml"), entry("modified", ".github/workflows/a.yml")];
    expect(selectWorkflowSourcePaths(diff).head).toEqual([".github/workflows/a.yml", ".github/workflows/b.yml"]);
  });
});

describe("mergeWorkflowSources", () => {
  const side = (files: Array<[string, string]>, dropped: Array<[string, "missing" | "too-large"]> = []) => ({
    files: files.map(([path, text]) => ({ path, text })),
    dropped: dropped.map(([path, reason]) => ({ path, reason })),
  });
  const sources = (base: TestSources["base"], head: TestSources["head"]): TestSources => ({ base, head });

  it("keeps an unavailable tests side as it is, without the workflow copies", () => {
    const tests = sources({ unavailable: "x" }, { unavailable: "x" });
    const workflows = sources(side([["w.yml", "a"]]), side([["w.yml", "b"]]));
    expect(mergeWorkflowSources(tests, workflows)).toEqual(tests);
  });

  it("leaves the tests side unchanged when the workflows side is unavailable", () => {
    const tests = sources(side([["t.test.ts", "a"]]), side([["t.test.ts", "b"]]));
    const merged = mergeWorkflowSources(tests, sources({ unavailable: "y" }, { unavailable: "y" }));
    expect(merged).toEqual(tests);
  });

  it("takes the union, sorted, and a path the tests side holds keeps the tests side's entry", () => {
    const tests = sources(
      side([["b.test.ts", "tb"]], [["gone.test.ts", "missing"]]),
      side([["z.test.ts", "tz"]], [["w-dropped.yml", "too-large"]]),
    );
    const workflows = sources(
      side([
        ["a.yml", "wa"],
        ["b.test.ts", "workflow-copy"],
      ]),
      side([["c.yml", "wc"]], [["w-dropped.yml", "missing"]]),
    );
    expect(mergeWorkflowSources(tests, workflows)).toEqual({
      base: {
        files: [
          { path: "a.yml", text: "wa" },
          { path: "b.test.ts", text: "tb" },
        ],
        dropped: [{ path: "gone.test.ts", reason: "missing" }],
      },
      head: {
        files: [
          { path: "c.yml", text: "wc" },
          { path: "z.test.ts", text: "tz" },
        ],
        dropped: [{ path: "w-dropped.yml", reason: "too-large" }],
      },
    });
  });
});
