import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). TI09 compares coverage.py's effective settings, built from the five root coverage.py files of each
// side, instead of comparing each file on its own. check() is loaded inside the test body: the AC test is written
// before the effective comparison exists. Here a root coverage.py file is added: it wins over the root files after it,
// and a side with no used root file compares as coverage.py's defaults.

const REPO_ROOT = "/home/runner/work/demo/demo";

type Mode = "block" | "warn";
type File = { path: string; text: string };

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff that adds `path` with `text` (an empty text gives git's header-only form). */
function addedDiff(path: string, text: string): string {
  const lines = [`diff --git a/${path} b/${path}`, "new file mode 100644"];
  if (text === "") return `${[...lines, "index 0000000..e69de29"].join("\n")}\n`;
  const added = linesOf(text).map((line) => `+${line}`);
  lines.push("index 0000000..2222222", "--- /dev/null", `+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added);
  return `${lines.join("\n")}\n`;
}

const sides = (base: File[], head: File[]): TestSources => ({
  base: { files: base, dropped: [] },
  head: { files: head, dropped: [] },
});

async function run(diff: string, repoFiles: string[], sources: TestSources, mode: Mode = "block"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [...repoFiles].sort(),
    testIntegrityMode: { input: mode },
    testSources: sources,
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

const PYPROJECT_90: File = { path: "pyproject.toml", text: "[tool.coverage.report]\nfail_under = 90\n" };

describe("CORE-614: an added root coverage.py file is judged on coverage.py's effective settings", () => {
  it("AC-1: an empty root .coveragerc added beside a pyproject.toml with fail_under = 90 gives one TI09 at .coveragerc saying fail_under removed and naming both files, block in mode block and warn in mode warn, with no shadow sentence", async () => {
    const coveragerc: File = { path: ".coveragerc", text: "" };
    for (const mode of ["block", "warn"] as const) {
      const report = await run(
        addedDiff(".coveragerc", ""),
        [".coveragerc", "pyproject.toml", "src/cart.ts"],
        sides([PYPROJECT_90], [PYPROJECT_90, coveragerc]),
        mode,
      );
      const signals = ti09(report);
      expect(signals, `${mode}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.path, `${mode}: at .coveragerc`).toBe(".coveragerc");
      expect(signals[0]?.detail, mode).toContain("fail_under removed");
      expect(signals[0]?.detail, `${mode}: names .coveragerc`).toContain(".coveragerc");
      expect(signals[0]?.detail, `${mode}: names pyproject.toml`).toContain("pyproject.toml");
      expect(signals[0]?.severity, `${mode}: the mode's severity`).toBe(mode);
      if (mode === "block") expect(report.verdict, "block: the verdict").toBe("fail");
      for (const signal of signals) {
        expect(signal.detail, `${mode}: no shadow sentence`).not.toContain("coverage.py now reads only");
      }
    }
  });

  it("AC-2: a root setup.cfg added with a [coverage:run] omit that widens the pyproject.toml omit gives one block TI09 at setup.cfg saying omit widened", async () => {
    const pyproject: File = { path: "pyproject.toml", text: '[tool.coverage.run]\nomit = ["tests/*"]\n' };
    const setupCfg: File = {
      path: "setup.cfg",
      text: "[metadata]\nname = demo\n\n[coverage:run]\nomit = tests/*, src/billing/*\n",
    };
    const report = await run(
      addedDiff("setup.cfg", setupCfg.text),
      ["pyproject.toml", "setup.cfg", "src/cart.ts"],
      sides([pyproject], [pyproject, setupCfg]),
    );
    const signals = ti09(report);
    expect(signals, "exactly one TI09 signal").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.path, "at setup.cfg").toBe("setup.cfg");
    expect(signals[0]?.detail).toContain("omit widened");
  });

  it("AC-5: a root .coveragerc, or a root tox.ini, added with omit = src/billing/* where no root coverage.py file was used at base gives one block TI09 at the added file saying omit widened", async () => {
    const added: File[] = [
      { path: ".coveragerc", text: "[run]\nomit = src/billing/*\n" },
      { path: "tox.ini", text: "[coverage:run]\nomit = src/billing/*\n" },
    ];
    for (const file of added) {
      const report = await run(addedDiff(file.path, file.text), [file.path, "src/cart.ts"], sides([], [file]));
      const signals = ti09(report);
      expect(signals, `${file.path}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, file.path).toBe("block");
      expect(signals[0]?.path, `${file.path}: at the added file`).toBe(file.path);
      expect(signals[0]?.detail, file.path).toContain("omit widened");
    }
  });

  it("AC-11: a root .coveragerc.toml added beside a pyproject.toml with fail_under = 90 is read: one comment line gives fail_under removed, [report] fail_under = 60 gives fail_under lowered, each one block TI09 at .coveragerc.toml with no shadow sentence", async () => {
    const cases: { text: string; rule: string }[] = [
      { text: "# coverage settings live here\n", rule: "fail_under removed" },
      { text: "[report]\nfail_under = 60\n", rule: "fail_under lowered" },
    ];
    for (const { text, rule } of cases) {
      const file: File = { path: ".coveragerc.toml", text };
      const report = await run(
        addedDiff(file.path, text),
        [".coveragerc.toml", "pyproject.toml", "src/cart.ts"],
        sides([PYPROJECT_90], [PYPROJECT_90, file]),
      );
      const signals = ti09(report);
      expect(signals, `${rule}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, rule).toBe("block");
      expect(signals[0]?.path, `${rule}: at .coveragerc.toml`).toBe(".coveragerc.toml");
      expect(signals[0]?.detail, rule).toContain(rule);
      for (const signal of signals) {
        expect(signal.detail, `${rule}: no shadow sentence`).not.toContain("coverage.py now reads only");
      }
    }
  });
});
