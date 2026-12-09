import { describe, expect, it } from "vitest";
import { listItem } from "../src/signals/yamlLines.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 follow-up 2 (second review of PR 364). The config reader decodes a double-quoted pattern as a JSON string, so
// `"gen/**"` is `gen/**`. TI14 now reads the exclusion items of the diff lines the same way, so rewriting an
// escaped pattern in plain form, or the other way round, is no new exclusion, with or without the committed copies. The
// reviewer's two cases are must-not-trigger; a real new pattern beside an escaped rewrite still triggers.

const CONFIG = ".pharn/ci.yml";
const REPO_ROOT = "/home/runner/work/demo/demo";
const EXCLUSION =
  "A coverage exclusion was added to the check config, so changed files it matches leave diff coverage.";
const HEAD = ["coverage:", "  file: coverage/lcov.info", "  threshold: 80"];
const ESCAPED = '"gen/\\u002a\\u002a"';

type Copies = { base: string | null; head: string | null };

async function ti14(diff: string, committed?: Copies) {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: fixture("test-files-deleted/files.txt").trim().split("\n"),
    testIntegrityMode: { input: "block" },
    ...(committed === undefined ? {} : { committedConfigCopies: committed }),
  });
  expectValidReport(report);
  return report.testIntegrity.signals
    .filter((signal) => String(signal.id) === "TI14")
    .map((signal) => ({ severity: signal.severity, path: signal.path, line: signal.line, detail: signal.detail }));
}

/** The config's lines 4 and on, `removed` replaced with `added`, as `git diff --unified=0` shows it. */
function rewrite(removed: string[], added: string[]): { diff: string; base: string; head: string } {
  const diff = [
    `diff --git a/${CONFIG} b/${CONFIG}`,
    "index 3333333..4444444 100644",
    `--- a/${CONFIG}`,
    `+++ b/${CONFIG}`,
    `@@ -4,${removed.length} +4,${added.length} @@ coverage:`,
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
    "",
  ].join("\n");
  return { diff, base: `${[...HEAD, ...removed].join("\n")}\n`, head: `${[...HEAD, ...added].join("\n")}\n` };
}

describe("TI14 reads exclusion items as the config reads them", () => {
  it("an escaped block item rewritten as a plain flow list is no new exclusion", async () => {
    const { diff, base, head } = rewrite(["  exclude:", `    - ${ESCAPED}`], ["  exclude: [gen/**]"]);
    expect(await ti14(diff, { base, head })).toEqual([]);
    expect(await ti14(diff)).toEqual([]);
  });

  it("an escaped flow item rewritten as a plain block item is no new exclusion", async () => {
    const { diff, base, head } = rewrite([`  exclude: [${ESCAPED}]`], ["  exclude:", "    - gen/**"]);
    expect(await ti14(diff, { base, head })).toEqual([]);
    expect(await ti14(diff)).toEqual([]);
  });

  it("a real new pattern beside an escaped rewrite is still an exclusion, on its line", async () => {
    const { diff, base, head } = rewrite(["  exclude:", `    - ${ESCAPED}`], ["  exclude: [gen/**, src/legacy/**]"]);
    const finding = { severity: "block", path: CONFIG, line: 4, detail: EXCLUSION };
    expect(await ti14(diff, { base, head })).toEqual([finding]);
    expect(await ti14(diff)).toEqual([finding]);
  });

  it("listItem still unquotes without decoding by default, for its other callers", () => {
    expect(listItem(`- ${ESCAPED}`)).toBe("gen/\\u002a\\u002a");
  });
});
