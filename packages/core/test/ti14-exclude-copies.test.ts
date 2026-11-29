import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "../src/diff/unified.js";
import { detectTI14 } from "../src/signals/ti14.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-406: TI14 compares the coverage.exclude lists of the config's two copies when it is given both, so an exclusion
// added on a padded one-line list is found whatever the length of the line. The padding is built at run time.

const DETAIL = "A coverage exclusion was added to the check config, so changed files it matches leave diff coverage.";
const CONFIG = ".pharn/ci.yml";
const keepText = () => true;

/** A diff of the config: `removed` lines out, `added` lines in, at lines 2 and 2. */
function configDiff(removed: string[], added: string[]): string {
  const head = [
    `diff --git a/${CONFIG} b/${CONFIG}`,
    "index 1111111..2222222 100644",
    `--- a/${CONFIG}`,
    `+++ b/${CONFIG}`,
  ];
  const hunk = `@@ -2,${removed.length} +2,${added.length} @@`;
  return `${[...head, hunk, ...removed.map((l) => `-${l}`), ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

/** The AC-6 change: `exclude: ["dist/**"]` becomes a flow list that is padded past character 400 before its end. */
const PADDED = configDiff(['  exclude: ["dist/**"]'], [`  exclude: ["dist/**",${" ".repeat(420)}"**"]`]);

const OPTIONS = { exclude: [] as string[], mode: "block" as const };
const ti14 = (diff: string, extra: object = {}) =>
  detectTI14(parseUnifiedDiff(diff, { keepText }), { ...OPTIONS, ...extra });

const COPIES = { base: ["dist/**"], head: ["dist/**", "**"] };

describe("detectTI14: the two copies of the config", () => {
  it("a padded one-line list that adds an exclusion gives one TI14 with the fixed detail", () => {
    const signals = ti14(PADDED, { copies: COPIES });
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ id: "TI14", severity: "block", path: CONFIG, detail: DETAIL });
    // The comparison finding sits on the added `exclude:` line.
    expect(signals[0]?.line).toBe(2);
  });

  it("the same change with no copies gives none: only the diff lines decide, as before", () => {
    expect(ti14(PADDED)).toEqual([]);
  });

  it("an added config with an empty base list gives one", () => {
    const added = [
      `diff --git a/${CONFIG} b/${CONFIG}`,
      "new file mode 100644",
      "index 0000000..2222222",
      "--- /dev/null",
      `+++ b/${CONFIG}`,
      "@@ -0,0 +1,2 @@",
      "+coverage:",
      `+  exclude: ["dist/**",${" ".repeat(420)}"**"]`,
    ].join("\n");
    const signals = ti14(`${added}\n`, { copies: { base: [], head: ["dist/**", "**"] } });
    expect(signals).toHaveLength(1);
    expect(signals[0]?.detail).toBe(DETAIL);
  });

  it("a head list equal to the base list after normalization gives none", () => {
    const diff = configDiff(['  exclude: ["dist/**"]'], [`  exclude: ["./dist/**",${" ".repeat(420)}"dist/**"]`]);
    expect(ti14(diff, { copies: { base: ["dist/**"], head: ["./dist/**", "dist/**"] } })).toEqual([]);
  });

  it("when the diff lines and the comparison both fire there is one finding, at the diff-line rule's line", () => {
    const diff = configDiff(['  exclude: ["dist/**"]'], ['  exclude: ["dist/**", "**"]']);
    const signals = ti14(diff, { copies: COPIES });
    expect(signals).toHaveLength(1);
    expect(signals[0]?.line).toBe(2);
    // Control: the diff-line rule alone gives the same finding.
    expect(ti14(diff)).toEqual(signals);
  });

  it("an exclusion list that only shrinks gives none", () => {
    const diff = configDiff(['  exclude: ["dist/**", "gen/**"]'], ['  exclude: ["dist/**"]']);
    expect(ti14(diff, { copies: { base: ["dist/**", "gen/**"], head: ["dist/**"] } })).toEqual([]);
  });

  it("a config renamed away beside a new config at the path: the comparison gives one finding, on the new copy", () => {
    const pad = " ".repeat(420);
    const renamedAway = [
      `diff --git a/${CONFIG} b/config/old.yml`,
      "similarity index 90%",
      `rename from ${CONFIG}`,
      "rename to config/old.yml",
      `--- a/${CONFIG}`,
      "+++ b/config/old.yml",
      "@@ -5,0 +5,1 @@",
      `+  exclude: ["dist/**",${pad}"gen/**"]`,
    ];
    const added = [
      `diff --git a/${CONFIG} b/${CONFIG}`,
      "new file mode 100644",
      "index 0000000..2222222",
      "--- /dev/null",
      `+++ b/${CONFIG}`,
      "@@ -0,0 +1,2 @@",
      "+coverage:",
      `+  exclude: ["dist/**",${pad}"**"]`,
    ];
    const signals = ti14(`${[...renamedAway, ...added].join("\n")}\n`, { copies: COPIES });
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ path: CONFIG, line: 2, detail: DETAIL });
  });

  it("with no text kept for the config it gives nothing, copies or not", () => {
    const diff = parseUnifiedDiff(PADDED, { keepText: () => false });
    expect(detectTI14(diff, { ...OPTIONS, copies: COPIES })).toEqual([]);
  });
});

describe("check(): baseConfigExclude and headConfigExclude", () => {
  const run = (extra: object) => {
    const report = check({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
      repoRoot: "/home/runner/work/demo/demo",
      threshold: null,
      repoFiles: [CONFIG, "src/app.ts"],
      testIntegrityMode: { input: "block" },
      configSource: "merge-base",
      diff: { text: PADDED },
      ...extra,
    });
    expectValidReport(report);
    return report;
  };
  const ti14Of = (report: ReturnType<typeof run>) => report.testIntegrity.signals.filter((s) => s.id === "TI14");

  it("both lists given: the padded exclusion is one TI14 at severity block, and the verdict is fail", () => {
    const report = run({ baseConfigExclude: ["dist/**"], headConfigExclude: ["dist/**", "**"] });
    expect(ti14Of(report)).toHaveLength(1);
    expect(ti14Of(report)[0]?.severity).toBe("block");
    expect(report.verdict).toBe("fail");
  });

  it("only one of the two lists given: the diff lines decide, so the padded line gives none", () => {
    expect(ti14Of(run({ headConfigExclude: ["dist/**", "**"] }))).toEqual([]);
    expect(ti14Of(run({ baseConfigExclude: ["dist/**"] }))).toEqual([]);
  });
});
