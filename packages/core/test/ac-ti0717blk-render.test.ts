import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// ti07-ti17-block-default, AC-8. check() and the renderer are loaded inside the test body. The reports are AC-1's: the
// TI07 must-trigger case warn-tobe-number in mode block and in mode warn. The TI07 hint is the code's fix hint; on a
// blocking finding the comment adds the accept-label clause in place of its final full stop.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CASE = `${FIXTURES}test-integrity/TI07/warn-tobe-number/`;
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nDA:2,1\nDA:3,1\nend_of_record\n";
const HEADING = "### 🔍 Test integrity";
const FINDING = /^- \S+ \*\*(TI\d\d)\*\* `([^`]+)`/;
const HINT =
  "  - Hint: Restore the expected values; if the behaviour really changed, say why in the pull request and have a reviewer confirm it.";
const ACCEPT =
  "; a reviewer who is not the PR author can record that sign-off by applying the accept label `pharn/accepted`.";

const byPath = (a: SourceFile, b: SourceFile) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

function sideFiles(dir: string): SourceFile[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".txt") && statSync(join(dir, name)).isFile())
    .map((name) => ({ path: name.slice(0, -".txt".length), text: readFileSync(join(dir, name), "utf8") }))
    .sort(byPath);
}

async function run(mode: "block" | "warn"): Promise<Report> {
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
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

/** The lines of the Test integrity section: from its heading to the line before the next `### ` heading. */
function section(markdown: string): string[] {
  const lines = markdown.split("\n");
  const start = lines.indexOf(HEADING);
  if (start === -1) throw new Error("no Test integrity heading");
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("### "));
  return [HEADING, ...(end === -1 ? rest : rest.slice(0, end))];
}

/** The hint line under the TI07 finding of the report's comment. */
async function ti07Hint(report: Report): Promise<string> {
  const signal = report.testIntegrity.signals.find((s) => String(s.id) === "TI07");
  expect(signal, "the report holds TI07").toBeDefined();
  const { renderMarkdown } = await import("../src/render/markdown.js");
  const lines = section(renderMarkdown(report));
  const at = lines.findIndex((line) => {
    const m = FINDING.exec(line);
    return m !== null && m[1] === "TI07" && m[2] === `${signal?.path}:${signal?.line}`;
  });
  expect(at, "the TI07 finding line").toBeGreaterThan(-1);
  return lines[at + 1] as string;
}

describe("renderMarkdown(): the TI07 hint offers the accept label only on a block", () => {
  it("AC-8: in the mode-block comment the TI07 hint ends with the accept-label clause naming pharn/accepted; in the mode-warn comment it does not carry that clause", async () => {
    const blocked = await run("block");
    expect(
      blocked.testIntegrity.signals.filter((s) => String(s.id) === "TI07").map((s) => s.severity),
      "block: TI07 severity",
    ).toEqual(["block"]);
    const blockHint = await ti07Hint(blocked);
    expect(blockHint, "block: the hint ends with the accept-label clause").toBe(`${HINT.slice(0, -1)}${ACCEPT}`);
    expect(blockHint.endsWith(ACCEPT), "block: ends with the clause").toBe(true);

    const warned = await run("warn");
    const warnHint = await ti07Hint(warned);
    expect(warnHint, "warn: the plain hint").toBe(HINT);
    expect(warnHint, "warn: no accept-label clause").not.toContain("`pharn/accepted`");
  });
});
