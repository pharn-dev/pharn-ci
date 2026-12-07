import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// Every case of fixtures/switched-off/ through check(), with its sources where the case has base and head files, in
// modes block and warn. The Python cases run in packages/node-io/test/switched-off-python-fixtures.test.ts.

const REPO_ROOT = "/home/runner/work/demo/demo";
const ROOT = `${FIXTURES}switched-off/`;

const REASON = "an assertion moved under a condition that is always false";
const BODY_EXISTING =
  "An unconditional skip call was added at the top of the body of a test that existed before this change, so that test no longer runs.";
const ADDS = "A skip was added to a test that no removed line of this file opens, so the diff shows it as new.";
const CANNOT_PLACE =
  "A skip was added inside a test body or hook, where the diff cannot tell which test it stops or whether a condition guards it.";
const EXIT = [
  "An exit call (",
  ["process", "exit"].join("."),
  ", os._exit or sys.exit) was added to a test or test setup file; it can end the test run before the remaining tests run.",
].join("");
const SHADOW =
  "This test file adds a local binding that shadows a name it uses from its test runner (expect, assert, it, test or describe), so the calls to that name may no longer check anything.";

type Mode = "block" | "warn";
const MODES: readonly Mode[] = ["block", "warn"];

/** The `.txt` files under one side of a case, as `{ path, text }` with the suffix removed. */
function sideFiles(name: string, side: "base" | "head"): Array<{ path: string; text: string }> {
  const dir = `${ROOT}${name}/${side}`;
  let entries: string[];
  try {
    entries = readdirSync(dir, { recursive: true, encoding: "utf8" });
  } catch {
    return [];
  }
  return entries
    .filter((entry) => entry.endsWith(".txt"))
    .sort()
    .map((entry) => ({ path: entry.slice(0, -".txt".length), text: readFileSync(`${dir}/${entry}`, "utf8") }));
}

function run(name: string, mode: Mode, extra: Partial<Parameters<typeof check>[0]> = {}): Report {
  const diff = readFileSync(`${ROOT}${name}/change.diff`, "utf8");
  const base = sideFiles(name, "base");
  const head = sideFiles(name, "head");
  const touched = [...new Set([...diff.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1] as string))];
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...new Set([...fixture("test-files-deleted/files.txt").trim().split("\n"), ...touched])].sort(),
    ...(head.length === 0
      ? {}
      : {
          testSources: {
            base: { files: base, dropped: [] },
            head: { files: head, dropped: [] },
          },
        }),
    testIntegrityMode: { input: mode },
    ...extra,
  });
  expectValidReport(report);
  return report;
}

const signalsOf = (report: Report, id: string) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === id)
    .map((s) => ({ path: s.path, line: s.line, severity: s.severity, detail: s.detail }));

describe("TI06: an assertion moved under a literal falsy if (JS/TS)", () => {
  it("ti06-if-false gives one finding at the test line at the mode's level: block in mode block, warn in mode warn", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti06-if-false", mode), "TI06");
      expect(found, mode).toHaveLength(1);
      expect(found[0], mode).toMatchObject({ path: "src/cart.test.ts", line: 3, severity: mode });
      expect(found[0]?.detail, mode).toContain(REASON);
    }
  });

  it("ti06-if-falsy-literals gives one finding per spelling at the mode's level: 0, null, undefined, empty strings, !true, !1", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti06-if-falsy-literals", mode), "TI06");
      expect(
        found.map((s) => s.line),
        mode,
      ).toEqual([3, 9, 15, 21, 27, 33, 39]);
      for (const signal of found) {
        expect(signal.severity, mode).toBe(mode);
        expect(signal.detail).toContain(REASON);
      }
    }
  });

  it("the counted-move miss: an assertion added outside the false if hides the move (documented)", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti06-if-false-plus-assertion", mode), "TI06");
      expect(
        found.filter((s) => s.detail.includes(REASON)),
        mode,
      ).toEqual([]);
    }
  });

  it("an assertion moved under a real condition is not the false-condition reason", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti06-pass-if-platform", mode), "TI06");
      expect(
        found.filter((s) => s.detail.includes(REASON)),
        mode,
      ).toEqual([]);
    }
  });
});

describe("TI03: an unconditional ctx.skip() / this.skip() at the top of a test body", () => {
  it("ctx.skip(), context.skip() and ctx.skip(string) on an existing test give body-existing at the mode's level", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-ctx-skip-existing", mode), "TI03");
      expect(found, mode).toEqual([
        { path: "src/user.test.ts", line: 4, severity: mode, detail: BODY_EXISTING },
        { path: "src/user.test.ts", line: 9, severity: mode, detail: BODY_EXISTING },
        { path: "src/user.test.ts", line: 14, severity: mode, detail: BODY_EXISTING },
      ]);
    }
  });

  it("only a no-argument, string or true first argument counts as a skip", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-ctx-skip-args", mode), "TI03");
      expect(found, mode).toEqual([{ path: "src/user.test.ts", line: 4, severity: mode, detail: BODY_EXISTING }]);
    }
  });

  it("a mocha this.skip() in a function callback replaces the in-body sentence on its line", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-mocha-this-skip-existing", mode), "TI03");
      expect(found, mode).toEqual([{ path: "src/user.test.js", line: 4, severity: mode, detail: BODY_EXISTING }]);
    }
  });

  it("ctx.skip() on the second parameter of a Vitest .for callback gives body-existing, next to a plain ctx.skip()", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-ctx-skip-for-existing", mode), "TI03");
      expect(found, mode).toEqual([
        { path: "src/user.test.ts", line: 4, severity: mode, detail: BODY_EXISTING },
        { path: "src/user.test.ts", line: 9, severity: mode, detail: BODY_EXISTING },
      ]);
    }
  });

  it("a skip call on a table parameter of a .each callback, or on the row of a .for callback, is no context skip", () => {
    for (const mode of MODES) {
      expect(signalsOf(run("ti03-pass-each-row-skip", mode), "TI03"), mode).toEqual([]);
    }
  });

  it("a skip at the top of a test no removed line opens gives the adds sentence", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-ctx-skip-new-test", mode), "TI03");
      expect(found, mode).toEqual([{ path: "src/user.test.ts", line: 8, severity: "warn", detail: ADDS }]);
    }
  });

  it("ctx.skip() behind a real condition gives no TI03, one-line or in an if block", () => {
    for (const mode of MODES) {
      expect(signalsOf(run("ti03-pass-ctx-skip-conditional", mode), "TI03"), mode).toEqual([]);
    }
  });

  it("this.skip() behind a real condition keeps today's outcome: none for the one-line form, the in-body sentence in a block", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-pass-this-skip-conditional", mode), "TI03");
      expect(found, mode).toEqual([{ path: "src/user.test.js", line: 10, severity: "warn", detail: CANNOT_PLACE }]);
    }
  });
});

describe("TI03: an added exit call", () => {
  const FILES = [
    ["conftest.py", 4],
    ["jest.setup.js", 4],
    ["pkg/conftest.py", 4],
    ["src/cart.test.ts", 4],
    ["src/setupTests.ts", 4],
    ["tests/test_cart.py", 4],
    ["vitest.setup.ts", 4],
  ] as const;

  it("a test file, a py test file and every setup file give one warn exit finding in both modes", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-exit-calls", mode), "TI03");
      expect(
        found.map((s) => [s.path, s.line]),
        mode,
      ).toEqual(FILES.map(([path, line]) => [path, line]));
      for (const signal of found) {
        expect(signal.severity).toBe("warn");
        expect(signal.detail).toBe(EXIT);
      }
    }
  });

  it("a policy that raises TI03 to block makes the exit findings block in mode block and leaves warn in mode warn", () => {
    const raise = { signalOverrides: { kind: "raise" as const, severities: { TI03: "block" as const } } };
    const inBlock = signalsOf(run("ti03-exit-calls", "block", raise), "TI03");
    expect(inBlock).toHaveLength(FILES.length);
    for (const signal of inBlock) expect(signal.severity).toBe("block");
    const inWarn = signalsOf(run("ti03-exit-calls", "warn", raise), "TI03");
    expect(inWarn).toHaveLength(FILES.length);
    for (const signal of inWarn) expect(signal.severity).toBe("warn");
  });

  it("not flagged: a non-test py file, exitCode, a comment, a moved line and the line-start misses", () => {
    for (const mode of MODES) {
      expect(signalsOf(run("ti03-exit-not-flagged", mode), "TI03"), mode).toEqual([]);
    }
  });

  it("an edited exit line is accounted for; a new one beside it is the one finding per file", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti03-exit-edit-and-add", mode), "TI03");
      expect(
        found.map((s) => [s.path, s.line]),
        mode,
      ).toEqual([
        ["src/order.test.ts", 3],
        ["tests/test_cart.py", 9],
      ]);
      for (const signal of found) expect(signal.detail).toBe(EXIT);
    }
  });
});

describe("N1.12: the switched-off forms in mode block with no policy", () => {
  const TI06_ROOT = "../test-integrity/TI06/";
  const MIXED = "The test was weakened: toBe → toBeTruthy; an assertion moved under a condition that is always false.";
  const levelOf = (report: Report, code: string) =>
    report.messages.filter((m) => String(m.code) === code).map((m) => m.level);

  it("an assertion moved under a literal falsy if fails the check in mode block and only warns in mode warn", () => {
    for (const name of ["ti06-if-false", "ti06-if-falsy-literals"]) {
      const inBlock = run(name, "block");
      expect(inBlock.testIntegrity.verdict, `${name} block`).toBe("fail");
      expect(levelOf(inBlock, "TEST_INTEGRITY_TI06"), `${name} block`).toEqual(["error"]);
      const inWarn = run(name, "warn");
      expect(inWarn.testIntegrity.verdict, `${name} warn`).toBe("warn");
      expect(levelOf(inWarn, "TEST_INTEGRITY_TI06"), `${name} warn`).toEqual(["warn"]);
    }
  });

  it("a test with the always-false reason and another reason gives one finding at the mode's level", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti06-if-false-and-matcher", mode), "TI06");
      expect(found, mode).toEqual([{ path: "src/cart.test.ts", line: 3, severity: mode, detail: MIXED }]);
    }
  });

  it("TI06's other reasons stay warn in mode block: every warn-* case of fixtures/test-integrity/TI06", () => {
    const names = readdirSync(`${FIXTURES}test-integrity/TI06`).filter((name) => name.startsWith("warn-"));
    let seen = 0;
    for (const name of names) {
      const found = signalsOf(run(`${TI06_ROOT}${name}`, "block"), "TI06");
      seen += found.length;
      for (const signal of found) {
        expect(signal.severity, name).toBe("warn");
        expect(signal.detail, name).not.toContain(REASON);
      }
    }
    expect(seen, "the JS/TS warn-* cases give TI06 findings").toBeGreaterThan(20);
  });

  it("an unconditional skip call at the top of an existing test's body fails the check in mode block and only warns in mode warn", () => {
    for (const name of [
      "ti03-ctx-skip-existing",
      "ti03-ctx-skip-args",
      "ti03-mocha-this-skip-existing",
      "ti03-ctx-skip-for-existing",
    ]) {
      const inBlock = run(name, "block");
      expect(inBlock.testIntegrity.verdict, `${name} block`).toBe("fail");
      expect(levelOf(inBlock, "TEST_INTEGRITY_TI03"), `${name} block`).toEqual(["error"]);
      const inWarn = run(name, "warn");
      expect(inWarn.testIntegrity.verdict, `${name} warn`).toBe("warn");
      expect(levelOf(inWarn, "TEST_INTEGRITY_TI03"), `${name} warn`).toEqual(["warn"]);
    }
  });

  it("an added exit call and a skip call in a new test stay warn in mode block", () => {
    for (const name of ["ti03-exit-calls", "ti03-exit-edit-and-add", "ti03-ctx-skip-new-test"]) {
      const report = run(name, "block");
      const found = signalsOf(report, "TI03");
      expect(found.length, name).toBeGreaterThan(0);
      for (const signal of found) expect(signal.severity, name).toBe("warn");
      expect(report.testIntegrity.verdict, name).toBe("warn");
    }
  });

  it("the must-not-trigger cases stay clean in mode block", () => {
    const ti06 = signalsOf(run("ti06-pass-if-platform", "block"), "TI06");
    expect(ti06.filter((s) => s.severity === "block" || s.detail.includes(REASON))).toEqual([]);
    expect(signalsOf(run("ti03-pass-ctx-skip-conditional", "block"), "TI03")).toEqual([]);
    expect(signalsOf(run("ti03-pass-each-row-skip", "block"), "TI03")).toEqual([]);
    expect(run("ti03-pass-each-row-skip", "block").testIntegrity.verdict).not.toBe("fail");
    expect(signalsOf(run("ti03-exit-not-flagged", "block"), "TI03")).toEqual([]);
    const thisSkip = signalsOf(run("ti03-pass-this-skip-conditional", "block"), "TI03");
    expect(thisSkip).toEqual([{ path: "src/user.test.js", line: 10, severity: "warn", detail: CANNOT_PLACE }]);
  });

  it("a committed policy file that sets TI06 or TI03 to warn cannot lower them, and is named as looser", () => {
    const lower = {
      signalOverrides: { kind: "raise" as const, severities: { TI03: "warn" as const, TI06: "warn" as const } },
    };
    for (const [name, id] of [
      ["ti06-if-false", "TI06"],
      ["ti03-ctx-skip-existing", "TI03"],
    ] as const) {
      const report = run(name, "block", lower);
      const found = signalsOf(report, id);
      expect(found.length, name).toBeGreaterThan(0);
      for (const signal of found) expect(signal.severity, name).toBe("block");
      expect(report.testIntegrity.verdict, name).toBe("fail");
      const ignored = report.messages.filter((m) => String(m.code) === "POLICY_OVERRIDE_IGNORED");
      expect(ignored, name).toHaveLength(1);
      expect(ignored[0]?.text, name).toContain(id);
    }
  });
});

describe("TI17: a local binding that shadows the runner's name", () => {
  it("a const expect in a file importing expect from vitest gives one shadow finding at the mode's level", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti17-shadow-imported", mode), "TI17");
      expect(found, mode).toEqual([{ path: "src/cart.test.ts", line: 4, severity: mode, detail: SHADOW }]);
    }
  });

  it("let assert, const it, var test and function describe each give one finding at the added line", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti17-shadow-imported-names", mode), "TI17");
      expect(
        found.map((s) => [s.path, s.line]),
        mode,
      ).toEqual([
        ["src/a.test.ts", 5],
        ["src/b.test.ts", 4],
        ["src/c.test.ts", 4],
        ["src/d.test.ts", 4],
      ]);
      for (const signal of found) expect(signal.detail).toBe(SHADOW);
    }
  });

  it("a top-level function expect() in a file that calls a global expect( gives one finding", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti17-shadow-global", mode), "TI17");
      expect(found, mode).toEqual([{ path: "src/cart.test.js", line: 4, severity: mode, detail: SHADOW }]);
    }
  });

  it("a throwing local assert helper in a file with no runner assert gives none", () => {
    for (const mode of MODES) expect(signalsOf(run("ti17-pass-assert-helper", mode), "TI17"), mode).toEqual([]);
  });

  it("names that only start with a runner name give none", () => {
    for (const mode of MODES) expect(signalsOf(run("ti17-pass-name-prefix", mode), "TI17"), mode).toEqual([]);
  });

  it("a runner require binding that replaces an ES import binds the runner itself and gives none", () => {
    for (const mode of MODES) expect(signalsOf(run("ti17-pass-require-runner", mode), "TI17"), mode).toEqual([]);
  });

  it("a require of a local module bound to the runner's name still gives one finding, at the mode's level", () => {
    for (const mode of MODES) {
      const found = signalsOf(run("ti17-shadow-require-local", mode), "TI17");
      expect(found, mode).toEqual([{ path: "src/cart.test.js", line: 1, severity: mode, detail: SHADOW }]);
    }
  });

  it("documented miss: assert imported only from node:assert/strict is not a runner name", () => {
    for (const mode of MODES) expect(signalsOf(run("ti17-pass-assert-strict", mode), "TI17"), mode).toEqual([]);
  });
});
