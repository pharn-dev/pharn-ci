import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). A deleted root coverage.py file and an added root .coveragerc.toml reach TI09's effective
// comparison, and so its did-not-run branch, even when the diff touches no other config TI09 reads. check() is loaded
// inside the test body: the AC test is written before the effective comparison exists. With no merge base TI09
// cannot compare them, so it says it did not run, an error in mode block.

const REPO_ROOT = "/home/runner/work/demo/demo";
const UNAVAILABLE = "TEST_INTEGRITY_INDEX_UNAVAILABLE";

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

describe("CORE-614: a root coverage.py file that leaves, or a .coveragerc.toml that arrives, with no merge base", () => {
  it("AC-12: with the base side unavailable (no merge base), a diff that only deletes the root .coveragerc, and one that only adds a root .coveragerc.toml, each give a TEST_INTEGRITY_INDEX_UNAVAILABLE error saying TI09 did not run", async () => {
    const toml = "[report]\nfail_under = 60\n";
    const cases: { name: string; diff: string; repoFiles: string[]; sources: TestSources }[] = [
      {
        name: "a deleted .coveragerc",
        diff: deletedDiff(".coveragerc", "[report]\nfail_under = 90\n"),
        repoFiles: ["src/cart.ts"],
        sources: { base: { unavailable: "no merge base" }, head: { files: [], dropped: [] } },
      },
      {
        name: "an added .coveragerc.toml",
        diff: addedDiff(".coveragerc.toml", toml),
        repoFiles: [".coveragerc.toml", "src/cart.ts"],
        sources: {
          base: { unavailable: "no merge base" },
          head: { files: [{ path: ".coveragerc.toml", text: toml }], dropped: [] },
        },
      },
    ];
    for (const { name, diff, repoFiles, sources } of cases) {
      const report = await run(diff, repoFiles, sources);
      const notRun = report.messages.filter(
        (m) => String(m.code) === UNAVAILABLE && m.text.includes("TI09 did not run:"),
      );
      expect(notRun.length, `${name}: a message says TI09 did not run`).toBeGreaterThan(0);
      for (const message of notRun) expect(message.level, `${name}: an error`).toBe("error");
    }
  });
});
