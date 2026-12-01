import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-4. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. The case is AC-1's first diff:
// both copies of the workflow in full, `paths-ignore: ['**']` added under `pull_request:`.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";

const BASE = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  unit-xyz:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - run: pnpm test",
];
const ADDED = "    paths-ignore: ['**']";
const HEAD = [...BASE.slice(0, 3), ADDED, ...BASE.slice(3)];
const DIFF = `${[
  `diff --git a/${CI} b/${CI}`,
  "index 1111111..2222222 100644",
  `--- a/${CI}`,
  `+++ b/${CI}`,
  "@@ -3,0 +4,1 @@",
  `+${ADDED}`,
].join("\n")}\n`;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

async function run(mode: "block" | "warn" | "off"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: mode },
    testSources: {
      base: { files: [{ path: CI, text: text(BASE) }], dropped: [] },
      head: { files: [{ path: CI, text: text(HEAD) }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti11 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
const messages = (report: Report) => report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI11");

describe("TI11: a total path filter follows the test-integrity mode", () => {
  it("AC-4: block gives a block signal, an error message and a failed verdict; warn gives warn; off gives no signal and a passing test-integrity verdict", async () => {
    const block = await run("block");
    expect(
      ti11(block).map((s) => s.severity),
      "block: severity",
    ).toEqual(["block"]);
    expect(
      messages(block).map((m) => m.level),
      "block: message level",
    ).toEqual(["error"]);
    expect(block.verdict, "block: verdict").toBe("fail");

    const warn = await run("warn");
    expect(
      ti11(warn).map((s) => s.severity),
      "warn: severity",
    ).toEqual(["warn"]);
    expect(
      messages(warn).map((m) => m.level),
      "warn: message level",
    ).toEqual(["warn"]);

    const off = await run("off");
    expect(off.testIntegrity.verdict, "off: test-integrity verdict").toBe("pass");
    expect(ti11(off), "off: no TI11").toEqual([]);
  });
});
