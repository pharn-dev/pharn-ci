import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). A rename into or out of the root changes which file coverage.py reads, so TI09 judges it on
// coverage.py's effective settings of each side instead of comparing the renamed file as if it stayed in place.
// check() is loaded inside the test body: the AC test is written before the effective comparison exists.

const REPO_ROOT = "/home/runner/work/demo/demo";

type File = { path: string; text: string };

/** A `--unified=0` diff that renames `from` to `to` with no change. */
function renamedDiff(from: string, to: string): string {
  return `${[`diff --git a/${from} b/${to}`, "similarity index 100%", `rename from ${from}`, `rename to ${to}`].join("\n")}\n`;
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

describe("CORE-614: a .coveragerc renamed into or out of the root", () => {
  it("AC-18: the root .coveragerc with fail_under = 90 renamed unchanged to pkg/.coveragerc, and pkg/.coveragerc with omit renamed to the root beside a pyproject.toml with fail_under = 90, each give one block TI09 at .coveragerc saying fail_under removed", async () => {
    const rootRc: File = { path: ".coveragerc", text: "[report]\nfail_under = 90\n" };
    const nestedOmit = "[run]\nomit = tests/*\n";
    const pyproject: File = { path: "pyproject.toml", text: "[tool.coverage.report]\nfail_under = 90\n" };
    const cases: { name: string; diff: string; repoFiles: string[]; sources: TestSources }[] = [
      {
        name: "out of the root",
        diff: renamedDiff(".coveragerc", "pkg/.coveragerc"),
        repoFiles: ["pkg/.coveragerc", "src/cart.ts"],
        sources: sides([rootRc], [{ path: "pkg/.coveragerc", text: rootRc.text }]),
      },
      {
        name: "into the root",
        diff: renamedDiff("pkg/.coveragerc", ".coveragerc"),
        repoFiles: [".coveragerc", "pyproject.toml", "src/cart.ts"],
        sources: sides(
          [{ path: "pkg/.coveragerc", text: nestedOmit }, pyproject],
          [{ path: ".coveragerc", text: nestedOmit }, pyproject],
        ),
      },
    ];
    for (const { name, diff, repoFiles, sources } of cases) {
      const signals = ti09(await run(diff, repoFiles, sources));
      expect(signals, `${name}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, name).toBe("block");
      expect(signals[0]?.path, `${name}: at .coveragerc`).toBe(".coveragerc");
      expect(signals[0]?.detail, name).toContain("fail_under removed");
    }
  });
});
