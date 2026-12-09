import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-9: in an added test file indexed at HEAD every focus is new, wherever
// the call stands. check() is loaded inside the test body. The test text is an array of quoted strings and the focus
// spelling is built from parts, so no line of this file starts with a focus form.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/new.test.ts";
const ONLY = ["on", "ly"].join("");
const FOCUS_IT = ["it", ONLY].join(".");

const HEAD = [`setup(); ${FOCUS_IT}("a", () => {`, "  expect(1).toBe(1);", "});"];

const DIFF = [
  `diff --git a/${PATH} b/${PATH}`,
  "new file mode 100644",
  "index 0000000..2222222",
  "--- /dev/null",
  `+++ b/${PATH}`,
  "@@ -0,0 +1,3 @@",
  ...HEAD.map((line) => `+${line}`),
  "",
].join("\n");

describe("CORE-426: TI04 on an added test file indexed at HEAD", () => {
  it("AC-9: setup(); followed by a focus on line 1 of an added file gives one TI04 at line 1", async () => {
    const { check } = await import("./text-coverage.js");
    const report: Report = check({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
      diff: { text: DIFF },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles: ["src/cart.ts", PATH],
      testSources: {
        base: { files: [], dropped: [] },
        head: { files: [{ path: PATH, text: `${HEAD.join("\n")}\n` }], dropped: [] },
      },
      testIntegrityMode: { input: "block" },
    });
    expectValidReport(report);
    const ti04 = report.testIntegrity.signals
      .filter((s) => String(s.id) === "TI04" && s.path === PATH)
      .map(({ line, severity }) => ({ line, severity }));
    expect(ti04).toEqual([{ line: 1, severity: "block" }]);
  });
});
