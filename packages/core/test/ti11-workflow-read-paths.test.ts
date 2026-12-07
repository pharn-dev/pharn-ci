import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { selectWorkflowReadPaths, selectWorkflowSourcePaths } from "../src/workflowSources.js";

// CORE-412. The workflow read also selects the root package.json on the head side, for TI11's in-place rule.

const entry = (status: DiffFile["status"], path: string, oldPath = path, extra: Partial<DiffFile> = {}): DiffFile => ({
  path,
  oldPath,
  status,
  addedLines: [],
  ...extra,
});

const WORKFLOW = ".github/workflows/ci.yml";

describe("selectWorkflowReadPaths", () => {
  it("adds package.json on the head side when a workflow is selected and repoFiles lists it", () => {
    const diff = [entry("modified", WORKFLOW)];
    expect(selectWorkflowReadPaths(diff, ["package.json", WORKFLOW])).toEqual({
      base: [WORKFLOW],
      head: [WORKFLOW, "package.json"].sort(),
    });
  });

  it("never adds it on the base side", () => {
    const diff = [entry("renamed", ".github/workflows/tests.yml", ".github/workflows/ci-old.yml")];
    const read = selectWorkflowReadPaths(diff, ["package.json"]);
    expect(read.base).toEqual([".github/workflows/ci-old.yml"]);
    expect(read.head).toEqual([".github/workflows/tests.yml", "package.json"]);
  });

  it("adds nothing when no workflow is selected", () => {
    const diffs: DiffFile[][] = [
      [entry("modified", "src/a.ts")],
      [entry("deleted", WORKFLOW)],
      [entry("modified", WORKFLOW, WORKFLOW, { binary: true })],
      [],
    ];
    for (const diff of diffs) {
      expect(selectWorkflowReadPaths(diff, ["package.json"]), JSON.stringify(diff)).toEqual(
        selectWorkflowSourcePaths(diff),
      );
    }
  });

  it("adds nothing when repoFiles does not list a root package.json", () => {
    const diff = [entry("modified", WORKFLOW)];
    for (const repoFiles of [[], [WORKFLOW], ["packages/app/package.json"]]) {
      expect(selectWorkflowReadPaths(diff, repoFiles), repoFiles.join(",")).toEqual(selectWorkflowSourcePaths(diff));
    }
  });

  it("selects package.json once when the diff is also a workflow list of several files", () => {
    const diff = [entry("modified", WORKFLOW), entry("added", ".github/workflows/new.yml")];
    const head = selectWorkflowReadPaths(diff, ["package.json"]).head;
    expect(head.filter((path) => path === "package.json")).toHaveLength(1);
    expect(head).toEqual([...head].sort());
  });
});
