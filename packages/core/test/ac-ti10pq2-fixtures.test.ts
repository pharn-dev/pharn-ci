import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceDrop, TestSourceFile } from "../src/testSources.js";
import { FIXTURES } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-591 (N6.3): TI10 no longer blocks an upload piped after the run (`vitest run --coverage && cat … | coveralls`)
// or a pipe inside balanced quotes (`vitest run && echo 'ok | done'`). These tests read the case directories of
// fixtures/test-integrity/TI10/ that pin both forms, on the diff lines alone and with both package.json texts in the
// test sources. check() and every fixture are read inside the test bodies: before the change the cases do not exist.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "package.json";
const REPO_FILES = ["package.json", "src/a.ts", "src/a.test.ts"];
const TI10_DIR = join(FIXTURES, "test-integrity", "TI10");

const side = (text: string): { files: TestSourceFile[]; dropped: TestSourceDrop[] } => ({
  files: [{ path: PATH, text }],
  dropped: [],
});

const caseFile = (name: string, file: string) => readFileSync(join(TI10_DIR, name, file), "utf8");

/** One case through check() in mode block: the diff alone, or the diff with both package.json texts as test sources. */
async function runCase(name: string, withSources: boolean): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const diff = caseFile(name, "change.diff");
  const sources = withSources
    ? {
        testSources: {
          base: side(caseFile(name, "base/package.json.txt")),
          head: side(caseFile(name, "head/package.json.txt")),
        },
      }
    : {};
  const report = check({
    version: "0.1.0",
    coverage: { text: readFileSync(join(FIXTURES, "test-files-deleted", "coverage.info"), "utf8"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: REPO_FILES,
    testIntegrityMode: { input: "block" },
    ...sources,
  });
  expectValidReport(report);
  return report;
}

const ti10 = (report: Report) => report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
const scriptsTest = (text: string) => (JSON.parse(text) as { scripts: Record<string, string> }).scripts.test;

describe("CORE-591: the upload piped after the run passes TI10", () => {
  it("AC-1: pass-pipe-after-and-upload, read on the diff lines alone, gives no TI10", async () => {
    const name = "pass-pipe-after-and-upload";
    const diff = caseFile(name, "change.diff");
    expect(diff, "the base test line").toContain('-    "test": "vitest run --coverage",');
    expect(diff, "the head test line").toContain(
      '+    "test": "vitest run --coverage && cat coverage/lcov.info | coveralls",',
    );
    expect(ti10(await runCase(name, false))).toEqual([]);
  });

  it("AC-1: pass-pipe-after-and-upload-sources, with both package.json texts in the test sources, gives no TI10", async () => {
    const name = "pass-pipe-after-and-upload-sources";
    expect(scriptsTest(caseFile(name, "base/package.json.txt")), "base").toBe("vitest run --coverage");
    expect(scriptsTest(caseFile(name, "head/package.json.txt")), "head").toBe(
      "vitest run --coverage && cat coverage/lcov.info | coveralls",
    );
    expect(ti10(await runCase(name, true))).toEqual([]);
  });

  it("AC-1: no directory named block-pipe-after-and-upload is left in fixtures/test-integrity/TI10", () => {
    const names = readdirSync(TI10_DIR);
    expect(names).toContain("pass-pipe-after-and-upload");
    expect(names).not.toContain("block-pipe-after-and-upload");
  });
});

describe("CORE-591: a pipe inside balanced quotes passes TI10", () => {
  it("AC-5: pass-quoted-pipe, read on the diff lines alone, gives no TI10", async () => {
    const name = "pass-quoted-pipe";
    const diff = caseFile(name, "change.diff");
    expect(diff, "the base test line").toContain('-    "test": "vitest run",');
    expect(diff, "the head test line").toContain(`+    "test": "vitest run && echo 'ok | done'",`);
    expect(ti10(await runCase(name, false))).toEqual([]);
  });

  it("AC-5: pass-quoted-pipe-sources, with both package.json texts in the test sources, gives no TI10", async () => {
    const name = "pass-quoted-pipe-sources";
    expect(scriptsTest(caseFile(name, "base/package.json.txt")), "base").toBe("vitest run");
    expect(scriptsTest(caseFile(name, "head/package.json.txt")), "head").toBe("vitest run && echo 'ok | done'");
    expect(ti10(await runCase(name, true))).toEqual([]);
  });
});
