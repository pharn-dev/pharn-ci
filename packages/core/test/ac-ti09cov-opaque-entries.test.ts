import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads .coveragerc, so
// nothing that depends on it may run while the file loads. A list entry holding `[`, `]`, `{` or `}` is opaque: TI09
// cannot say what it matches, so gaining one in omit, or dropping one from source with no static entry deciding, gives
// a warn "cannot be compared" finding naming the key.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = ".coveragerc";
const BASE = "[run]\nomit = tests/*\nsource = src, {lib,pkg}\n";

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of .coveragerc that replaces every base line by every head line. */
function diffOf(head: string): string {
  const removed = linesOf(BASE).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(head: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(head) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [PATH, "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: PATH, text: BASE }], dropped: [] },
      head: { files: [{ path: PATH, text: head }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

describe("TI09: opaque coverage.py list entries", () => {
  it("AC-10: omit gaining src/[ab]/*, and source dropping the {lib,pkg} entries, each give exactly one warn TI09 saying cannot be compared and naming omit, then source", async () => {
    const omit = ti09(await run("[run]\nomit = tests/*, src/[ab]/*\nsource = src, {lib,pkg}\n"));
    expect(omit, "omit gains src/[ab]/*: exactly one TI09 signal").toHaveLength(1);
    expect(omit[0]?.severity, "omit gains src/[ab]/*: warn").toBe("warn");
    expect(omit[0]?.detail).toContain("cannot be compared");
    expect(omit[0]?.detail, "names omit").toContain("omit");

    const source = ti09(await run("[run]\nomit = tests/*\nsource = src\n"));
    expect(source, "source = src: exactly one TI09 signal").toHaveLength(1);
    expect(source[0]?.severity, "source = src: warn").toBe("warn");
    expect(source[0]?.detail).toContain("cannot be compared");
    expect(source[0]?.detail, "names source").toContain("source");
  });
});
