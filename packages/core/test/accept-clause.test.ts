import { describe, expect, it } from "vitest";

import { acceptLabelApplies, acceptTestIntegrity } from "../src/acceptLabel.js";
import { withFixHints } from "../src/fix/attach.js";
import { MESSAGE_FIXES } from "../src/fix/table.js";
import { renderMarkdown } from "../src/render/markdown.js";
import {
  type Message,
  type Report,
  type TestIntegritySignal,
  testIntegritySignalMessages,
  verdictOf,
} from "../src/report.js";
import { TEST_INTEGRITY_SIGNALS } from "../src/signals/registry.js";
import { WHOLE_RUN_SENTENCE_LEADS } from "../src/testIntegrityUnreadable.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-414 (N2.3). Whatever the accept label lowers names it, from the one path in render/markdown.ts (the registry's
// `accept` and the two liftable messages), and nothing it never lowers does. What the label lowers is not written here:
// it is read off `acceptLabelApplies` and `acceptTestIntegrity` (acceptLabel.ts), so the comment and the label cannot
// drift apart. A new signal, a new liftable message or a change to what the label lowers fails this test until the
// comment follows.

const REPO_ROOT = "/home/runner/work/demo/demo";
const HEADING = "### 🔍 Test integrity";
const LABEL = "pharn/accepted";
const CLAUSE = `; a reviewer who is not the PR author can record that sign-off by applying the accept label \`${LABEL}\`.`;
/** The clause's words, found anywhere in a comment. */
const NAMES_LABEL = "can record that sign-off by applying the accept label";
const SIGNAL_CODE = /^TEST_INTEGRITY_TI\d\d$/;
const LIFTABLE = ["TEST_INTEGRITY_INDEX_UNAVAILABLE", "TEST_INTEGRITY_TEXT_TRUNCATED"];

/** The golden report with only the given signals and messages, mode `block`, fix hints attached, validated. */
function reportWith(signals: TestIntegritySignal[], messages: Message[]): Report {
  const base = check({
    version: "0.1.0",
    coverage: { text: fixture("golden/coverage.info"), format: "lcov" },
    diff: { text: fixture("golden/pr.diff") },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: fixture("golden/files.txt").trim().split("\n"),
    testIntegrityMode: { input: "block" },
  });
  const verdict = signals.some((s) => s.severity === "block")
    ? "fail"
    : signals.some((s) => s.severity === "warn")
      ? "warn"
      : "pass";
  const report = withFixHints({
    ...base,
    verdict: verdictOf(messages),
    messages,
    testIntegrity: { ...base.testIntegrity, mode: "block", source: "input", verdict, signals },
  } as Report);
  expectValidReport(report);
  return report;
}

/** The label as a reviewer who is not the author applies it, on a report the Action would ask about; else the report. */
function accepted(report: Report): Report {
  if (!acceptLabelApplies(report)) return report;
  const result = acceptTestIntegrity(report, { label: LABEL, by: "reviewer" });
  expectValidReport(result);
  return result;
}

/** The hint line under the first line that holds `marker`. */
function hintUnder(lines: readonly string[], marker: string): string {
  const at = lines.findIndex((line) => line.includes(marker));
  expect(at, `${marker} is listed`).toBeGreaterThan(-1);
  const hint = lines[at + 1] ?? "";
  expect(hint.startsWith("  - Hint: "), `${marker} has a hint`).toBe(true);
  return hint;
}

/** The lines of the Test integrity section: from its heading to the line before the next `### ` heading. */
function section(markdown: string): string {
  const lines = markdown.split("\n");
  const start = lines.indexOf(HEADING);
  expect(start, "the Test integrity heading").toBeGreaterThan(-1);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("### "));
  return `${[HEADING, ...(end === -1 ? rest : rest.slice(0, end))].join("\n")}\n`;
}

describe("CORE-414: every finding the accept label lowers names it, and nothing else does", () => {
  it("a block finding of every registry id is lowered by the label, and its hint ends with the clause", () => {
    const signals = TEST_INTEGRITY_SIGNALS.map(
      (s, i): TestIntegritySignal =>
        ({ id: s.id, severity: "block", path: `src/t${i}.test.ts`, line: 1, detail: `A ${s.id} finding.` }) as never,
    );
    const report = reportWith(signals, testIntegritySignalMessages(signals));
    const after = accepted(report);
    const lines = renderMarkdown(report).split("\n");
    for (const [i, signal] of TEST_INTEGRITY_SIGNALS.entries()) {
      const lowered = after.testIntegrity.signals[i]?.severity === "warn";
      // Control: the label does lower every block finding today; a change there fails here, so the comment follows.
      expect(lowered, `${signal.id}: the label lowers its block finding`).toBe(true);
      const hint = hintUnder(lines, `**${signal.id}**`);
      expect(hint.endsWith(CLAUSE), `${signal.id}: ${hint}`).toBe(lowered);
      expect(hint, signal.id).toBe(`  - Hint: ${signal.fix.hint.slice(0, -1)}${CLAUSE}`);
    }
  });

  it("an error-level TEST_INTEGRITY_<id> message of every emitted id is lowered by the label, and its hint ends with the clause", () => {
    for (const signal of TEST_INTEGRITY_SIGNALS.filter((s) => "message" in s)) {
      const code = `TEST_INTEGRITY_${signal.id}`;
      const finding = {
        id: signal.id,
        severity: "block",
        path: "src/a.test.ts",
        line: 1,
        detail: "A finding.",
      } as never;
      const messages = testIntegritySignalMessages([finding]);
      expect(
        messages.map((m) => [m.code, m.level]),
        code,
      ).toEqual([[code, "error"]]);
      const after = accepted(reportWith([finding], messages));
      const lowered = after.messages.find((m) => m.code === code)?.level === "warn";
      expect(lowered, `${code}: the label lowers it`).toBe(true);
      // The message alone (its findings cut, or another producer's report) is listed in Messages with its hint.
      const hint = hintUnder(renderMarkdown(reportWith([], messages)).split("\n"), `\`${code}\``);
      expect(hint.endsWith(CLAUSE), `${code}: ${hint}`).toBe(lowered);
    }
  });

  it("the two liftable messages name the label exactly when the label lowers them: never the did-not-run error, never a warning", () => {
    const cases: { name: string; message: Message; lowers: boolean }[] = [];
    const perFile = "The test index could not read src/a.test.ts, so it was not checked.";
    const didNotRun = `${WHOLE_RUN_SENTENCE_LEADS[0]} because the test index is unavailable.`;
    for (const code of LIFTABLE) {
      cases.push({ name: `${code} error`, message: { level: "error", code, text: perFile } as Message, lowers: true });
      cases.push({ name: `${code} warn`, message: { level: "warn", code, text: perFile } as Message, lowers: false });
    }
    cases.push({
      name: "the did-not-run error",
      message: { level: "error", code: "TEST_INTEGRITY_INDEX_UNAVAILABLE", text: didNotRun } as Message,
      lowers: false,
    });
    for (const { name, message, lowers } of cases) {
      const report = reportWith([], [message]);
      const level = accepted(report).messages.find((m) => m.code === message.code)?.level;
      const lowered = message.level === "error" && level === "warn";
      // Control: both branches are exercised, the lowered and the kept.
      expect(lowered, `${name}: lowered by the label`).toBe(lowers);
      const markdown = renderMarkdown(report);
      expect(markdown.includes(NAMES_LABEL), `${name}: names the label`).toBe(lowered);
      if (lowered) expect(hintUnder(markdown.split("\n"), `\`${message.code}\``).endsWith(CLAUSE), name).toBe(true);
    }
  });

  it("no other message code is lowered by the label, and none names it, even at level error", () => {
    const others = Object.keys(MESSAGE_FIXES).filter((code) => !SIGNAL_CODE.test(code) && !LIFTABLE.includes(code));
    expect(others.length).toBeGreaterThan(50);
    for (const code of others) {
      const message = { level: "error", code, text: "A message." } as Message;
      const report = reportWith([], [message]);
      const after = accepted(report);
      const lowered = after.messages.find((m) => m.code === code)?.level !== "error";
      expect(lowered, `${code}: the label does not lower it`).toBe(false);
      expect(renderMarkdown(report).includes(NAMES_LABEL), `${code}: names no label`).toBe(lowered);
    }
  });

  it("the TI01 and TI11 comment fixtures show the clause under their block findings", async () => {
    const cases = [
      ["TI01", "test-integrity/TI01/block-code-stays.diff", "../../../fixtures/golden-accept-clause/ti01.md"],
      ["TI11", "test-integrity/TI11/block-workflow-deleted.diff", "../../../fixtures/golden-accept-clause/ti11.md"],
    ] as const;
    for (const [id, diff, golden] of cases) {
      const report = check({
        version: "0.1.0",
        coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
        diff: { text: fixture(diff) },
        repoRoot: REPO_ROOT,
        threshold: 80,
        repoFiles: fixture("test-files-deleted/files.txt").trim().split("\n"),
        testIntegrityMode: { input: "block" },
      });
      expectValidReport(report);
      const blocks = report.testIntegrity.signals.filter((s) => s.id === id && s.severity === "block");
      expect(blocks.length, `${id}: a block finding`).toBeGreaterThan(0);
      const text = section(renderMarkdown(report));
      const lines = text.split("\n");
      for (const [at, line] of lines.entries()) {
        if (line.includes(`**${id}**`)) expect(lines[at + 1]?.endsWith(CLAUSE), `${id}: ${line}`).toBe(true);
      }
      await expect(text).toMatchFileSnapshot(golden);
    }
  });
});
