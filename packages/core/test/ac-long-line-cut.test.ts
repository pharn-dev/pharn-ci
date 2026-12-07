import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-406. check() and acceptTestIntegrity() are loaded inside each test body: these tests are written before the
// build marks a file cut at a long line, so nothing the build changes may run while the file loads. threshold is null,
// so diff coverage adds no error of its own and the verdict follows from the cut message alone.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const ACCEPT = { label: "pharn/accepted", by: "Reviewer-1" };
const PAD = " ".repeat(420);

/** The markers each padded line hides past character 400, built from parts. */
const FOCUS = ["it", ".on", "ly(", '"runs", () => {});'].join("");
const OR_TRUE = ["|", "| tr", "ue"].join("");
const V8_START = ["/* v8 ", "ignore ", "start */"].join("");
const GO_SKIP = ["t.Sk", 'ip("later")'].join("");
const SNAPSHOT = ["--snapshot", "-update", '"'].join("");
const UPDATE = ["-", 'u",'].join("");

/** N1.15: a marker TI16 or TI17 reads, built from parts, and a test file for it (TI17 in both languages). */
const LINT_OFF = ["/", "/ es", "lint-dis", "able-next-line no-console"].join("");
const SELF_TS = ["exp", "ect(total).toBe(total);"].join("");
const SELF_PY = ["ass", "ert total == total"].join("");
const SIGNAL_FILES: [string, string, string][] = [
  ["TI16", "src/lint.test.ts", LINT_OFF],
  ["TI17", "src/self.test.ts", SELF_TS],
  ["TI17", "tests/test_self.py", SELF_PY],
];

/** The six file and line pairs of AC-1: one added line each, padded with 420 spaces before or after its start. */
const AC1_FILES: [string, string][] = [
  ["src/focus.test.ts", `${PAD}${FOCUS}`],
  [".github/workflows/ci.yml", `      - run: npm test${PAD}${OR_TRUE}`],
  ["src/app.ts", `{${PAD}${V8_START}`],
  ["pkg/math_test.go", `${PAD}${GO_SKIP}`],
  ["pyproject.toml", `addopts = "-q${PAD}${SNAPSHOT}`],
  ["package.json", `    "test": "vitest run${PAD}${UPDATE}`],
];

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(diff: string, paths: string[], mode: "block" | "warn"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const input: TextCheckInput = {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [...new Set([...paths, "src/app.ts", "src/x.ts"])],
    testIntegrityMode: { input: mode },
    diff: { text: diff },
  };
  const report = check(input);
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

const focusReport = (mode: "block" | "warn") =>
  run(modified("src/focus.test.ts", [`${PAD}${FOCUS}`]), ["src/focus.test.ts"], mode);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("CORE-406: a changed line cut at 400 characters marks the file as cut", { timeout: 60_000 }, () => {
  it.each(AC1_FILES)(
    "AC-1: a modified %s with one added line padded past 400 characters gives one error naming it, and the verdict is fail",
    async (path, line) => {
      // The Given: the line is longer than 400 characters and holds its marker past character 400.
      expect(line.length, path).toBeGreaterThan(400);
      expect(line.slice(400).trim().length, `${path}: non-whitespace past 400`).toBeGreaterThan(0);
      const report = await run(modified(path, [line]), [path], "block");
      const messages = truncated(report);
      expect(messages, `one ${CODE} for ${path}`).toHaveLength(1);
      expect(messages[0]?.level, `${CODE} level for ${path}`).toBe("error");
      expect(messages[0]?.text).toContain(`\`${path}\``);
      expect(report.verdict, `verdict for ${path}`).toBe("fail");
    },
  );

  it("AC-2: a padded test file is named; a long line in a file no signal reads and a whitespace-only tail are not", async () => {
    const diff = [
      modified("src/focus.test.ts", [`${PAD}${FOCUS}`]),
      modified("test/fixtures/data.json", ["x".repeat(500)]),
      modified("src/trail.test.ts", [`const a = 1;${" ".repeat(450)}`]),
    ].join("");
    const paths = ["src/focus.test.ts", "test/fixtures/data.json", "src/trail.test.ts"];
    const report = await run(diff, paths, "block");
    const messages = truncated(report);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.level).toBe("error");
    const text = messages[0]?.text ?? "";
    expect(text).toContain("`src/focus.test.ts`");
    expect(text).not.toContain("test/fixtures/data.json");
    expect(text).not.toContain("src/trail.test.ts");
  });

  it("AC-3: in mode warn the message names the padded test file at level warn, and the verdict is not fail", async () => {
    const report = await focusReport("warn");
    const messages = truncated(report);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.level).toBe("warn");
    expect(messages[0]?.text).toContain("`src/focus.test.ts`");
    expect(report.verdict).not.toBe("fail");
  });

  // F7 (text-truncated-tail-scan-3): a long added line with no token past character 400 no longer marks a code file,
  // so the minified line now gives no message; the accept-label half reads the padded focus line, which still marks.
  it("AC-4: a minified 600-character line with no token in a test file gives no cut message; a padded focus line is an error in mode block, and the accept label lowers it to warn", async () => {
    const { acceptTestIntegrity } = await import("../src/acceptLabel.js");
    const minifiedPath = "src/bundle.test.js";
    const minified = "a=1;".repeat(150);
    expect(minified).toHaveLength(600);
    const plain = await run(modified(minifiedPath, [minified]), [minifiedPath], "block");
    expect(truncated(plain), "no message for the minified line").toEqual([]);
    expect(plain.verdict, "verdict for the minified line").not.toBe("fail");

    const path = "src/focus.test.ts";
    const report = await focusReport("block");
    const before = truncated(report);
    expect(before, "one message before acceptance").toHaveLength(1);
    expect(before[0]?.level, "level before acceptance").toBe("error");
    expect(before[0]?.text).toContain(`\`${path}\``);
    expect(report.verdict, "verdict before acceptance").toBe("fail");

    const accepted = acceptTestIntegrity(structuredClone(report), ACCEPT);
    expectValidReport(accepted);
    const after = truncated(accepted);
    expect(after, "the message stays after acceptance").toHaveLength(1);
    expect(after[0]?.level).toBe("warn");
    expect(accepted.verdict).toBe("warn");
    expect(accepted.testIntegrity.accepted).toEqual({ label: "pharn/accepted", by: "Reviewer-1" });
  });

  it("AC-5: the message for a file cut at a long line says test integrity reads the first 400 characters", async () => {
    const report = await focusReport("block");
    const messages = truncated(report);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.text).toContain("400 characters");
  });

  it.each(SIGNAL_FILES)(
    "N1.15: a %s marker padded past 400 characters in %s gives no finding but one error naming the file, and the verdict is fail",
    async (id, path, marker) => {
      const of = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === id);
      // Control: the same marker inside the first 400 characters is read, and nothing is cut.
      const plain = await run(modified(path, [marker]), [path], "block");
      expect(of(plain), `${id} control for ${path}`).not.toEqual([]);
      expect(truncated(plain)).toEqual([]);

      const line = `${PAD}${marker}`;
      expect(line.slice(400).trim().length, `${path}: non-whitespace past 400`).toBeGreaterThan(0);
      const report = await run(modified(path, [line]), [path], "block");
      expect(of(report), `no ${id} past the cut in ${path}`).toEqual([]);
      const messages = truncated(report);
      expect(messages, `one ${CODE} for ${path}`).toHaveLength(1);
      expect(messages[0]?.level).toBe("error");
      expect(messages[0]?.text).toContain(`\`${path}\``);
      expect(report.verdict).toBe("fail");

      const warned = await run(modified(path, [line]), [path], "warn");
      expect(truncated(warned).map((m) => m.level)).toEqual(["warn"]);
      expect(warned.verdict).not.toBe("fail");
    },
  );
});
