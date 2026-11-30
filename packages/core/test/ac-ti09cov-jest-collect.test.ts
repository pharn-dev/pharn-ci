import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 judges the jest
// `collectCoverageFrom` list, so nothing that depends on it may run while the file loads. Three changes narrow it: a
// positive entry replaced by one that matches less, a negated entry gained, and the first narrowing in the `jest` key
// of package.json.

const REPO_ROOT = "/home/runner/work/demo/demo";

interface Change {
  path: string;
  base: string;
  head: string;
}

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of `path` that replaces every base line by every head line. */
function diffOf({ path, base, head }: Change): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(change: Change): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(change) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [change.path, "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: change.path, text: change.base }], dropped: [] },
      head: { files: [{ path: change.path, text: change.head }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

const jestConfig = (list: string[]) => `module.exports = {\n  collectCoverageFrom: ${JSON.stringify(list)},\n};\n`;
const packageJson = (list: string[]) =>
  `${JSON.stringify({ name: "demo", jest: { collectCoverageFrom: list } }, null, 2)}\n`;

const BASE_LIST = ["src/**/*.js"];

const CASES: { label: string; change: Change }[] = [
  {
    label: "jest.config.js narrowed to src/cart/**/*.js",
    change: { path: "jest.config.js", base: jestConfig(BASE_LIST), head: jestConfig(["src/cart/**/*.js"]) },
  },
  {
    label: "jest.config.js gains !src/billing/**",
    change: {
      path: "jest.config.js",
      base: jestConfig(BASE_LIST),
      head: jestConfig(["src/**/*.js", "!src/billing/**"]),
    },
  },
  {
    label: "package.json jest key narrowed to src/cart/**/*.js",
    change: { path: "package.json", base: packageJson(BASE_LIST), head: packageJson(["src/cart/**/*.js"]) },
  },
];

describe("TI09: a narrowed jest collectCoverageFrom", () => {
  it("AC-2: collectCoverageFrom narrowed in jest.config.js, a negated entry gained there, and the same narrowing in the jest key of package.json each give exactly one block TI09 saying collectCoverageFrom narrowed", async () => {
    for (const { label, change } of CASES) {
      const signals = ti09(await run(change));
      expect(signals, `${label}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `${label}: block`).toBe("block");
      expect(signals[0]?.path, `${label}: at the config`).toBe(change.path);
      expect(signals[0]?.detail, label).toContain("collectCoverageFrom narrowed");
    }
  });
});
