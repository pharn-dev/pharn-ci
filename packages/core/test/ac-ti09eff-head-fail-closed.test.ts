import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). TI09 compares coverage.py's effective settings, built from the five root coverage.py files of each
// side. check() is loaded inside the test body: the AC test is written before the effective comparison exists. Here
// the head side cannot be built: a root file that is or might be used at head is refused or dropped, after a base
// side whose effective settings were built (coverage.py's defaults included). TI09 then fails closed with one
// (config) finding at the mode's level and names the file in TEST_INTEGRITY_INDEX_UNAVAILABLE.

const REPO_ROOT = "/home/runner/work/demo/demo";
const UNAVAILABLE = "TEST_INTEGRITY_INDEX_UNAVAILABLE";
const HEAD_LOST = "(config) could no longer be compared at head";

type Mode = "block" | "warn";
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

/** A `--unified=0` diff of `path` that replaces every base line by every head line. */
function modifiedDiff(path: string, base: string, head: string): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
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
const unavailableText = (report: Report) =>
  report.messages
    .filter((m) => String(m.code) === UNAVAILABLE)
    .map((m) => m.text)
    .join(" ");

const PYPROJECT_90: File = { path: "pyproject.toml", text: "[tool.coverage.report]\nfail_under = 90\n" };

describe("CORE-614: a head side that cannot be built fails closed", () => {
  it("AC-8: an added root .coveragerc holding [run] twice, or a modified root setup.cfg whose head holds [coverage:run] twice, beside a pyproject.toml with fail_under = 90 gives one TI09 (config) at that file, block in mode block and warn in mode warn, and names it in TEST_INTEGRITY_INDEX_UNAVAILABLE", async () => {
    const coveragerc: File = { path: ".coveragerc", text: "[run]\nomit = tests/*\n\n[run]\nomit = src/billing/*\n" };
    const setupBase = "[metadata]\nname = demo\n";
    const setupHead = `${setupBase}\n[coverage:run]\nomit = tests/*\n\n[coverage:run]\nomit = src/billing/*\n`;
    const cases: { path: string; diff: string; repoFiles: string[]; sources: TestSources }[] = [
      {
        path: ".coveragerc",
        diff: addedDiff(".coveragerc", coveragerc.text),
        repoFiles: [".coveragerc", "pyproject.toml", "src/cart.ts"],
        sources: sides([PYPROJECT_90], [PYPROJECT_90, coveragerc]),
      },
      {
        path: "setup.cfg",
        diff: modifiedDiff("setup.cfg", setupBase, setupHead),
        repoFiles: ["pyproject.toml", "setup.cfg", "src/cart.ts"],
        sources: sides(
          [PYPROJECT_90, { path: "setup.cfg", text: setupBase }],
          [PYPROJECT_90, { path: "setup.cfg", text: setupHead }],
        ),
      },
    ];
    for (const { path, diff, repoFiles, sources } of cases) {
      for (const mode of ["block", "warn"] as const) {
        const report = await run(diff, repoFiles, sources, mode);
        const signals = ti09(report);
        const where = `${path}, mode ${mode}`;
        expect(signals, `${where}: exactly one TI09 signal`).toHaveLength(1);
        expect(signals[0]?.path, `${where}: at the unreadable file`).toBe(path);
        expect(signals[0]?.detail.startsWith(HEAD_LOST), `${where}: ${signals[0]?.detail}`).toBe(true);
        expect(signals[0]?.severity, `${where}: the mode's severity`).toBe(mode);
        expect(unavailableText(report), `${where}: TEST_INTEGRITY_INDEX_UNAVAILABLE names the file`).toContain(path);
      }
    }
  });

  it("AC-9: a root pyproject.toml with no coverage settings at base whose head opens with the unclosed header [project gives one block TI09 (config) at pyproject.toml", async () => {
    const base = '[project]\nname = "demo"\n';
    const head = '[project\nname = "demo"\n';
    const report = await run(
      modifiedDiff("pyproject.toml", base, head),
      ["pyproject.toml", "src/cart.ts"],
      sides([{ path: "pyproject.toml", text: base }], [{ path: "pyproject.toml", text: head }]),
    );
    const signals = ti09(report);
    expect(signals, "exactly one TI09 signal").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.path, "at pyproject.toml").toBe("pyproject.toml");
    expect(signals[0]?.detail.startsWith(HEAD_LOST), signals[0]?.detail).toBe(true);
  });

  it("AC-13: a deleted root .coveragerc with fail_under = 90, beside a tracked pyproject.toml whose head copy the sources drop with over-file-cap, gives one block TI09 (config) and names pyproject.toml in TEST_INTEGRITY_INDEX_UNAVAILABLE", async () => {
    const coveragerc: File = { path: ".coveragerc", text: "[report]\nfail_under = 90\n" };
    const pyproject: File = { path: "pyproject.toml", text: "[tool.coverage.report]\nfail_under = 60\n" };
    const report = await run(deletedDiff(".coveragerc", coveragerc.text), ["pyproject.toml", "src/cart.ts"], {
      base: { files: [coveragerc, pyproject], dropped: [] },
      head: { files: [], dropped: [{ path: "pyproject.toml", reason: "over-file-cap" }] },
    });
    const signals = ti09(report);
    expect(signals, "exactly one TI09 signal").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail.startsWith(HEAD_LOST), signals[0]?.detail).toBe(true);
    expect(unavailableText(report), "TEST_INTEGRITY_INDEX_UNAVAILABLE names pyproject.toml").toContain(
      "pyproject.toml",
    );
  });
});
