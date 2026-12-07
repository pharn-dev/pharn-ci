import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-7: the scan reads a long added line up to its bound of
// 64 KiB. A line under the bound with no token marks nothing, a line over the bound marks its file unread, and a token
// near the end of a line under the bound is found. check() is loaded inside the test body, so nothing the build
// changes runs while this file loads. threshold is null, so diff coverage adds no error of its own.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PATH = "src/data.ts";
const V8_START = ["/* v8 ", "ignore ", "start */"].join("");

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(line: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [PATH, "src/app.ts", "src/x.ts"],
    testIntegrityMode: { input: "block" },
    diff: { text: modified(PATH, [line]) },
  });
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("F7: the scan bound of 64 KiB", { timeout: 60_000 }, () => {
  it("AC-7: 60,000 x characters give no cut message; 70,000 x characters, and 59,000 x with a V8 ignore-start comment, each give one error", async () => {
    const under = await run("x".repeat(60_000));
    expect(truncated(under), `no ${CODE} for 60,000 characters with no token`).toEqual([]);

    for (const [label, line] of [
      ["70,000 characters, over the bound", "x".repeat(70_000)],
      ["59,000 characters and a coverage-ignore comment", `${"x".repeat(59_000)} ${V8_START}`],
    ] as const) {
      const report = await run(line);
      const messages = truncated(report);
      expect(messages, `one ${CODE}: ${label}`).toHaveLength(1);
      expect(messages[0]?.level, label).toBe("error");
      expect(messages[0]?.text, label).toContain(`\`${PATH}\``);
      expect(report.verdict, label).toBe("fail");
    }
  });
});
