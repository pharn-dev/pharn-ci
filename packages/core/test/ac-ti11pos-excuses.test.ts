import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: the named-test-files warn is excused by a full run kept on an added line, by the same step removed
// elsewhere (a move), and never judges a glob or a directory. check() is loaded inside the test body, so nothing the
// build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const NAMED_TEST_FILES =
  "A workflow step was added that runs only named test files, so it may stand in for the full test run.";
const CI = ".github/workflows/ci.yml";
const DIR = "test-integrity/TI11";

/** A modified file with one hunk per entry: `[oldStart, newStart, removed lines, added lines]`. */
function edit(path: string, hunks: Array<[number, number, string[], string[]]>): string {
  const body = hunks.flatMap(([oldStart, newStart, removed, added]) => {
    const oldPart = removed.length === 0 ? `${oldStart - 1},0` : `${oldStart},${removed.length}`;
    const newPart = added.length === 0 ? `${newStart - 1},0` : `${newStart},${added.length}`;
    return [`@@ -${oldPart} +${newPart} @@`, ...removed.map((l) => `-${l}`), ...added.map((l) => `+${l}`)];
  });
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, ...body].join("\n")}\n`;
}

/** The diff with every added line whose step runs exactly `npx vitest run` taken out, its hunk header adjusted. */
function withoutFullRun(diff: string): string {
  const lines = diff.split("\n");
  const out: string[] = [];
  let header = -1;
  let dropped = 0;
  for (const line of lines) {
    if (/^@@ /.test(line)) {
      header = out.length;
    } else if (line.startsWith("+") && !line.startsWith("+++") && /npx vitest run\s*$/.test(line)) {
      dropped += 1;
      const at = out[header] ?? "";
      out[header] = at.replace(/\+(\d+)(?:,(\d+))? @@/, (_, start: string, count?: string) => {
        const left = (count === undefined ? 1 : Number(count)) - 1;
        return `+${start},${left} @@`;
      });
      continue;
    }
    out.push(line);
  }
  if (dropped === 0) throw new Error("the diff adds no `npx vitest run` step");
  return out.join("\n");
}

async function ti11(diff: string) {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: fixture("test-files-deleted/files.txt").trim().split("\n"),
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI11");
}

const addedLines = (diff: string) => diff.split("\n").filter((line) => line.startsWith("+") && !line.startsWith("+++"));

describe("CORE-621: the excuses of the named-test-files warn", () => {
  it("AC-18: a full run, a full run beside the step, a moved step, a glob and a directory give nothing; leaving the full run out gives one warn", async () => {
    const fullRun = fixture(`${DIR}/pass-added-full-run.diff`);
    expect(fullRun, "pass-added-full-run is a new file").toMatch(/^--- \/dev\/null$/m);
    expect(
      addedLines(fullRun).some((line) => /npx vitest run\s*$/.test(line)),
      "it runs npx vitest run",
    ).toBe(true);
    expect(await ti11(fullRun), "pass-added-full-run: no TI11").toEqual([]);

    const withFullRun = fixture(`${DIR}/pass-added-with-full-run.diff`);
    expect(withFullRun, "pass-added-with-full-run is a new file").toMatch(/^--- \/dev\/null$/m);
    const added = addedLines(withFullRun);
    expect(
      added.some((line) => /npx vitest run src\/smoke\.test\.ts\s*$/.test(line)),
      "the smoke step",
    ).toBe(true);
    expect(
      added.some((line) => /npx vitest run\s*$/.test(line)),
      "the full-run step",
    ).toBe(true);
    expect(await ti11(withFullRun), "pass-added-with-full-run: no TI11").toEqual([]);

    const leftOut = await ti11(withoutFullRun(withFullRun));
    expect(leftOut, "the full run left out: exactly one TI11").toHaveLength(1);
    expect(leftOut[0]?.severity).toBe("warn");
    expect(leftOut[0]?.detail).toBe(NAMED_TEST_FILES);

    const step = "      - run: npx vitest run src/one.test.ts";
    const moved = edit(CI, [
      [20, 20, [step], []],
      [31, 30, [], [step]],
    ]);
    expect(await ti11(moved), "a moved step: no TI11").toEqual([]);

    for (const command of ["npx vitest run 'src/**/*.test.ts'", "npx jest src/cart"]) {
      const diff = edit(CI, [[31, 31, [], [`      - run: ${command}`]]]);
      expect(await ti11(diff), `${command}: no TI11`).toEqual([]);
    }
  });
});
