import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 warns about an added
// coverage.py config, so nothing that depends on it may run while the file loads. coverage.py reads its settings from
// the first config file it finds in one directory, so a .coveragerc or .coveragerc.toml added beside a pyproject.toml
// that was already tracked means the pyproject.toml coverage settings no longer apply. TI09 gives one warn for it.

const REPO_ROOT = "/home/runner/work/demo/demo";

const ADDED: { path: string; text: string }[] = [
  { path: ".coveragerc", text: "[run]\nomit = tests/*\n" },
  { path: ".coveragerc.toml", text: '[run]\nomit = ["tests/*"]\n' },
];

/** A `--unified=0` diff that adds `path` with `text`. */
function addedDiff(path: string, text: string): string {
  const added = text
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222", "--- /dev/null"];
  lines.push(`+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(path: string, text: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: addedDiff(path, text) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [path, "pyproject.toml", "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [], dropped: [] },
      head: { files: [{ path, text }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

describe("TI09: a coverage.py config added beside an existing one", () => {
  it("AC-11: adding .coveragerc, or .coveragerc.toml, at the root beside a tracked pyproject.toml gives exactly one warn TI09 at the added file saying it cannot be compared because coverage.py now reads only the added file", async () => {
    for (const { path, text } of ADDED) {
      const signals = (await run(path, text)).testIntegrity.signals.filter((s) => String(s.id) === "TI09");
      expect(signals, `${path}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `${path}: warn`).toBe("warn");
      expect(signals[0]?.path, `${path}: at the added file`).toBe(path);
      expect(signals[0]?.detail, path).toContain("cannot be compared");
      expect(signals[0]?.detail, `${path}: coverage.py now reads only the added file`).toContain(
        "coverage.py now reads only",
      );
      expect(signals[0]?.detail, `${path}: the detail names the added file`).toContain(path);
    }
  });
});
