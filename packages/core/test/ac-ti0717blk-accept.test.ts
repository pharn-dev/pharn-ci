import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// ti07-ti17-block-default, AC-4. check() and the accept-label functions are loaded inside the test body. The report is
// AC-1's: the TI07 must-trigger case warn-tobe-number in mode block, with its base and head test sources and a coverage
// file that covers the changed source line. The label is applied by a user account that is not the PR author.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CASE = `${FIXTURES}test-integrity/TI07/warn-tobe-number/`;
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nDA:2,1\nDA:3,1\nend_of_record\n";
const LABEL = "pharn/accepted";
const AUTHOR = "agent-author";
const REVIEWER = "second-reviewer";

const byPath = (a: SourceFile, b: SourceFile) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

function sideFiles(dir: string): SourceFile[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".txt") && statSync(join(dir, name)).isFile())
    .map((name) => ({ path: name.slice(0, -".txt".length), text: readFileSync(join(dir, name), "utf8") }))
    .sort(byPath);
}

async function blockReport(): Promise<Report> {
  const base = sideFiles(`${CASE}base`);
  const head = sideFiles(`${CASE}head`);
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: readFileSync(`${CASE}change.diff`, "utf8") },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...new Set([...head.map((f) => f.path), "src/cart.ts"])].sort(),
    testSources: { base: { files: base, dropped: [] }, head: { files: head, dropped: [] } },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const ti07 = (report: Report) =>
  report.testIntegrity.signals.filter((s) => String(s.id) === "TI07").map((s) => s.severity);

describe("A blocking TI07 finding is signed off with the accept label", () => {
  it("AC-4: before the sign-off the test-integrity verdict is fail and the report asks for the accept label; after a reviewer who is not the author applies it, TI07 is warn, a TEST_INTEGRITY_ACCEPTED message is there and the test-integrity verdict is warn", async () => {
    const { acceptLabelApplies, acceptTestIntegrity, decideAcceptLabel } = await import("../src/acceptLabel.js");
    const before = await blockReport();
    expect(ti07(before), "before: TI07 severity").toEqual(["block"]);
    expect(before.testIntegrity.verdict, "before: test-integrity verdict").toBe("fail");
    expect(acceptLabelApplies(before), "before: the report asks for the accept label").toBe(true);

    const decision = decideAcceptLabel({
      label: LABEL,
      authorLogin: AUTHOR,
      events: [{ event: "labeled", label: { name: LABEL }, actor: { type: "User", login: REVIEWER } }],
    });
    expect(decision, "the label from a user who is not the author counts").toEqual({ honoured: true, by: REVIEWER });

    const after = acceptTestIntegrity(before, { label: LABEL, by: REVIEWER });
    expectValidReport(after);
    expect(ti07(after), "after: TI07 severity").toEqual(["warn"]);
    expect(
      after.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_ACCEPTED"),
      "after: one TEST_INTEGRITY_ACCEPTED message",
    ).toHaveLength(1);
    expect(after.testIntegrity.verdict, "after: test-integrity verdict").toBe("warn");
  });
});
