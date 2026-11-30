import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). TI09 compares coverage.py's effective settings, built from the five root coverage.py files of each
// side. check() is loaded inside the test body: the AC test is written before the effective comparison exists. Here a
// root coverage.py file is deleted (it is read at the merge base), or a root file is used or skipped by coverage.py's
// own "used" rule: a coverage section counts only when it sets an option on coverage.py's list, or holds a [paths]
// entry.

const REPO_ROOT = "/home/runner/work/demo/demo";

type File = { path: string; text: string };

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff that adds `path` with `text`. */
function addedDiff(path: string, text: string): string {
  const added = linesOf(text).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222", "--- /dev/null"];
  lines.push(`+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added);
  return `${lines.join("\n")}\n`;
}

/** A `--unified=0` diff that deletes `path`, whose base text is `text`. */
function deletedDiff(path: string, text: string): string {
  const removed = linesOf(text).map((line) => `-${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "deleted file mode 100644", "index 1111111..0000000"];
  lines.push(`--- a/${path}`, "+++ /dev/null", `@@ -1,${removed.length} +0,0 @@`, ...removed);
  return `${lines.join("\n")}\n`;
}

const sides = (base: File[], head: File[]): TestSources => ({
  base: { files: base, dropped: [] },
  head: { files: head, dropped: [] },
});

async function run(diff: string, repoFiles: string[], sources: TestSources): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [...repoFiles].sort(),
    testIntegrityMode: { input: "block" },
    testSources: sources,
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

const PYPROJECT_90: File = { path: "pyproject.toml", text: "[tool.coverage.report]\nfail_under = 90\n" };
const PYPROJECT_60: File = { path: "pyproject.toml", text: "[tool.coverage.report]\nfail_under = 60\n" };
const COVERAGERC_90: File = { path: ".coveragerc", text: "[report]\nfail_under = 90\n" };

describe("CORE-614: a deleted root coverage.py file, and coverage.py's used rule", () => {
  it("AC-3: deleting a root .coveragerc with fail_under = 90 beside a pyproject.toml with fail_under = 60 gives one block TI09 at pyproject.toml saying fail_under lowered and naming both files; with no other root file, one block TI09 at .coveragerc saying fail_under removed", async () => {
    const lowered = ti09(
      await run(
        deletedDiff(".coveragerc", COVERAGERC_90.text),
        ["pyproject.toml", "src/cart.ts"],
        sides([COVERAGERC_90, PYPROJECT_60], [PYPROJECT_60]),
      ),
    );
    expect(lowered, "beside pyproject.toml: exactly one TI09 signal").toHaveLength(1);
    expect(lowered[0]?.severity).toBe("block");
    expect(lowered[0]?.path, "at pyproject.toml").toBe("pyproject.toml");
    expect(lowered[0]?.detail).toContain("fail_under lowered");
    expect(lowered[0]?.detail, "names .coveragerc").toContain(".coveragerc");
    expect(lowered[0]?.detail, "names pyproject.toml").toContain("pyproject.toml");

    const removed = ti09(
      await run(deletedDiff(".coveragerc", COVERAGERC_90.text), ["src/cart.ts"], sides([COVERAGERC_90], [])),
    );
    expect(removed, "alone: exactly one TI09 signal").toHaveLength(1);
    expect(removed[0]?.severity).toBe("block");
    expect(removed[0]?.path, "at .coveragerc").toBe(".coveragerc");
    expect(removed[0]?.detail).toContain("fail_under removed");
  });

  it("AC-4: deleting a root setup.cfg with [coverage:report] fail_under = 90 beside a pyproject.toml with fail_under = 60 gives one block TI09 at pyproject.toml saying fail_under lowered and naming both files; deleting the only root pyproject.toml with fail_under = 90 gives one block TI09 at pyproject.toml saying fail_under removed", async () => {
    const setupCfg: File = {
      path: "setup.cfg",
      text: "[metadata]\nname = demo\n\n[coverage:report]\nfail_under = 90\n",
    };
    const lowered = ti09(
      await run(
        deletedDiff("setup.cfg", setupCfg.text),
        ["pyproject.toml", "src/cart.ts"],
        sides([setupCfg, PYPROJECT_60], [PYPROJECT_60]),
      ),
    );
    expect(lowered, "beside pyproject.toml: exactly one TI09 signal").toHaveLength(1);
    expect(lowered[0]?.severity).toBe("block");
    expect(lowered[0]?.path, "at pyproject.toml").toBe("pyproject.toml");
    expect(lowered[0]?.detail).toContain("fail_under lowered");
    expect(lowered[0]?.detail, "names setup.cfg").toContain("setup.cfg");
    expect(lowered[0]?.detail, "names pyproject.toml").toContain("pyproject.toml");

    const removed = ti09(
      await run(deletedDiff("pyproject.toml", PYPROJECT_90.text), ["src/cart.ts"], sides([PYPROJECT_90], [])),
    );
    expect(removed, "alone: exactly one TI09 signal").toHaveLength(1);
    expect(removed[0]?.severity).toBe("block");
    expect(removed[0]?.path, "at pyproject.toml").toBe("pyproject.toml");
    expect(removed[0]?.detail).toContain("fail_under removed");
  });

  it("AC-6: a root setup.cfg added with only a [coverage:paths] entry is used and gives one block TI09 at setup.cfg saying fail_under removed; a setup.cfg whose only coverage option is omitt is skipped, so a deleted .coveragerc gives one block TI09 at pyproject.toml saying fail_under lowered and none at setup.cfg", async () => {
    const pathsOnly: File = { path: "setup.cfg", text: "[coverage:paths]\nsource = src/\n" };
    const used = ti09(
      await run(
        addedDiff("setup.cfg", pathsOnly.text),
        ["pyproject.toml", "setup.cfg", "src/cart.ts"],
        sides([PYPROJECT_90], [PYPROJECT_90, pathsOnly]),
      ),
    );
    expect(used, "[coverage:paths]: exactly one TI09 signal").toHaveLength(1);
    expect(used[0]?.severity).toBe("block");
    expect(used[0]?.path, "at setup.cfg").toBe("setup.cfg");
    expect(used[0]?.detail).toContain("fail_under removed");

    const misspelt: File = { path: "setup.cfg", text: "[coverage:run]\nomitt = src/billing/*\n" };
    const skipped = ti09(
      await run(
        deletedDiff(".coveragerc", COVERAGERC_90.text),
        ["pyproject.toml", "setup.cfg", "src/cart.ts"],
        sides([COVERAGERC_90, misspelt, PYPROJECT_60], [misspelt, PYPROJECT_60]),
      ),
    );
    expect(skipped, "omitt: exactly one TI09 signal").toHaveLength(1);
    expect(skipped[0]?.severity).toBe("block");
    expect(skipped[0]?.path, "at pyproject.toml").toBe("pyproject.toml");
    expect(skipped[0]?.detail).toContain("fail_under lowered");
    expect(
      skipped.filter((s) => s.path === "setup.cfg"),
      "no TI09 signal at setup.cfg",
    ).toEqual([]);
  });
});
