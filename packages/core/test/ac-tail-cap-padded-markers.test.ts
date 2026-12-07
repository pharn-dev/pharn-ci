import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-2: a marker a line-reading signal reacts to, padded past
// character 400, still marks its file, in JS/TS, Python and Go test files and in JS/TS and Python source files, while
// the same padding before a plain call marks nothing. check() is loaded inside the test body, so nothing the build
// changes runs while this file loads. threshold is null, so diff coverage adds no error of its own.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PAD = " ".repeat(420);
const CONTROL = 'log("runs");';

/** The twelve file and marker pairs of AC-2, every marker built from parts. */
const PAIRS: [string, string][] = [
  ["src/focus.test.ts", ["it", ".on", "ly(", '"runs", () => {});'].join("")],
  ["src/skip.test.ts", ["it", ".sk", "ip(", '"runs", () => {});'].join("")],
  ["src/exit.test.ts", ["proc", "ess.ex", "it(0);"].join("")],
  ["src/lint.test.ts", ["/", "/ es", "lint-dis", "able-next-line no-console"].join("")],
  ["src/self.test.ts", ["exp", "ect(total).to", "Be(total);"].join("")],
  ["src/snap.test.ts", ["view.xto", "MatchInline", "Snapshot();"].join("")],
  ["tests/test_self.py", ["ass", "ert total == total"].join("")],
  ["tests/test_skip.py", ["pyt", "est.sk", 'ip("later")'].join("")],
  ["tests/test_helper.py", ["de", "f always(value):"].join("")],
  ["pkg/math_test.go", ["t.Sk", 'ip("later")'].join("")],
  ["src/app.ts", ["/* v8 ", "ignore ", "start */"].join("")],
  ["src/app.py", ["# prag", "ma: no ", "cover"].join("")],
];

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(diff: string, path: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [...new Set([path, "src/app.ts", "src/x.ts"])],
    testIntegrityMode: { input: "block" },
    diff: { text: diff },
  });
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("F7: a marker padded past character 400 still marks its file", { timeout: 60_000 }, () => {
  it.each(PAIRS)(
    "AC-2: in %s a plain call padded past 400 characters gives no cut message, and the padded marker gives one error",
    async (path, marker) => {
      const control = await run(modified(path, [`${PAD}${CONTROL}`]), path);
      expect(truncated(control), `no ${CODE} for the plain call in ${path}`).toEqual([]);

      const line = `${PAD}${marker}`;
      expect(line.indexOf(marker), `${path}: the marker starts past 400`).toBe(420);
      const report = await run(modified(path, [line]), path);
      const messages = truncated(report);
      expect(messages, `one ${CODE} for ${path}`).toHaveLength(1);
      expect(messages[0]?.level, `${CODE} level for ${path}`).toBe("error");
      expect(messages[0]?.text).toContain(`\`${path}\``);
      expect(messages[0]?.text).toContain("400 characters");
      expect(report.verdict, `verdict for ${path}`).toBe("fail");
    },
  );
});
