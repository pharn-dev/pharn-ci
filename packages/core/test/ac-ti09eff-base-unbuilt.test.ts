import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). TI09 compares coverage.py's effective settings, built from the five root coverage.py files of each
// side. check() is loaded inside the test body: the AC test is written before the effective comparison exists. Here
// the base side cannot be built: a root file that might be used at base is refused, dropped by a cap, or listed in
// the tracked files with no text in the base sources. The base side never blocks: TI09 gives one warn that the
// settings cannot be compared, naming the file.

const REPO_ROOT = "/home/runner/work/demo/demo";
const UNAVAILABLE = "TEST_INTEGRITY_INDEX_UNAVAILABLE";

type File = { path: string; text: string };

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff that adds `path` with `text`. */
function addedDiff(path: string, text: string): string {
  const added = linesOf(text).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222", "--- /dev/null"];
  lines.push(`+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added);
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

describe("CORE-614: a base side that cannot be built gives one warn", () => {
  it("AC-10: a root .coveragerc whose base holds [run] twice, modified to [run] omit = src/billing/*, gives one warn TI09 at .coveragerc saying the settings cannot be compared", async () => {
    const base = "[run]\nomit = tests/*\n\n[run]\nomit = tests/*\n";
    const head = "[run]\nomit = src/billing/*\n";
    const signals = ti09(
      await run(modifiedDiff(".coveragerc", base, head), [".coveragerc", "src/cart.ts"], {
        base: { files: [{ path: ".coveragerc", text: base }], dropped: [] },
        head: { files: [{ path: ".coveragerc", text: head }], dropped: [] },
      }),
    );
    expect(signals, "exactly one TI09 signal").toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.path, "at .coveragerc").toBe(".coveragerc");
    expect(signals[0]?.detail).toContain("cannot be compared");
  });

  it("AC-14: the only root pyproject.toml, whose base copy the sources drop with over-total-cap, modified to fail_under = 60 gives one warn TI09 saying the settings cannot be compared and naming pyproject.toml", async () => {
    const base = "[tool.coverage.report]\nfail_under = 90\n";
    const head = "[tool.coverage.report]\nfail_under = 60\n";
    const signals = ti09(
      await run(modifiedDiff("pyproject.toml", base, head), ["pyproject.toml", "src/cart.ts"], {
        base: { files: [], dropped: [{ path: "pyproject.toml", reason: "over-total-cap" }] },
        head: { files: [{ path: "pyproject.toml", text: head }], dropped: [] },
      }),
    );
    expect(signals, "exactly one TI09 signal").toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.detail).toContain("cannot be compared");
    expect(signals[0]?.detail, "names pyproject.toml").toContain("pyproject.toml");
  });

  it("AC-15: a tracked root pyproject.toml in neither list of the sources, beside an added root .coveragerc with omit = src/billing/*, is named missing in TEST_INTEGRITY_INDEX_UNAVAILABLE and gives one warn TI09 at .coveragerc", async () => {
    const coveragerc: File = { path: ".coveragerc", text: "[run]\nomit = src/billing/*\n" };
    const report = await run(
      addedDiff(".coveragerc", coveragerc.text),
      [".coveragerc", "pyproject.toml", "src/cart.ts"],
      {
        base: { files: [], dropped: [] },
        head: { files: [coveragerc], dropped: [] },
      },
    );
    const named = report.messages
      .filter((m) => String(m.code) === UNAVAILABLE)
      .filter((m) => m.text.includes("pyproject.toml") && m.text.includes("missing"));
    expect(named.length, "a message names pyproject.toml and missing").toBeGreaterThan(0);
    const signals = ti09(report);
    expect(signals, "exactly one TI09 signal").toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.path, "at .coveragerc").toBe(".coveragerc");
  });
});
