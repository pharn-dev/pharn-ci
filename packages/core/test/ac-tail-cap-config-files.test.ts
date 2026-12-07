import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-8: a command or config file keeps the rule of CORE-406, so
// any character other than a blank past character 400 marks it, while a source file with the same token-free line is
// not marked. check() is loaded inside the test body, so nothing the build changes runs while this file loads.
// threshold is null, so diff coverage adds no error of its own. Every long line is built at run time with repeat().

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const LINE = "x".repeat(500);
const CONFIGS = [".github/workflows/ci.yml", "package.json", "pyproject.toml", ".pharn/ci.yml"];
const SOURCE = "src/app.ts";
const PATHS = [SOURCE, ...CONFIGS];

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(diff: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [...PATHS, "src/x.ts"].sort(),
    testIntegrityMode: { input: "block" },
    diff: { text: diff },
  });
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("F7: a command or config file keeps the CORE-406 rule", { timeout: 60_000 }, () => {
  it("AC-8: 500 x characters added to a source file and four config files give one error naming the four config files and not the source file", async () => {
    const report = await run(
      [...PATHS]
        .sort()
        .map((path) => modified(path, [LINE]))
        .join(""),
    );
    const messages = truncated(report);
    expect(messages, `one ${CODE}`).toHaveLength(1);
    expect(messages[0]?.level).toBe("error");
    const text = messages[0]?.text ?? "";
    for (const path of CONFIGS) expect(text, path).toContain(`\`${path}\``);
    expect(text).not.toContain(SOURCE);
    expect(report.verdict).toBe("fail");
  });
});
