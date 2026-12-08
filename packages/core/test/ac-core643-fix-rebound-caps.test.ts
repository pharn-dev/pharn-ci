import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import type { PythonSourceIndexFile, PythonSpawnResult } from "../src/testIndex/pythonTypes.js";
import type { TestModuleMock } from "../src/testIndex/types.js";

// CORE-643 review fixes, AC-2: the Python index's list of names a changed source file binds again is checked against
// core's caps, a count and a length in UTF-16 code units. A source whose list is over a cap counts as a source that was
// not read, and the rest of the output is still used. The output is hand-built here and goes through pythonRunOutcome;
// its sources then go to detectTI12. Both are loaded inside the test body.

const MOD = "pkg/mod.py";
const OTHER = "pkg/other.py";
const TEST = "tests/test_mod.py";

/** One parsed source entry: `helper` on lines 1 to 2 and `total` on lines 5 to 6, no import, no star import. */
const entry = (id: number, rebound: string[]) => ({
  id,
  parsed: true,
  defs: [
    { name: "helper", kind: "def", line: 1, endLine: 2, parent: null },
    { name: "total", kind: "def", line: 5, endLine: 6, parent: null },
  ],
  binds: [],
  star: false,
  rebound,
  reboundAttrs: [],
});

/** Each changed source file has line 6, inside `total`, as its only changed line: no line of `helper` changed. */
const changed = (path: string): DiffFile => ({
  path,
  oldPath: path,
  status: "modified",
  addedLines: [],
  newRanges: [{ start: 6, count: 1 }],
});

const spawned = (stdout: string): PythonSpawnResult => ({
  errorCode: null,
  timedOut: false,
  exitCode: 0,
  stdout,
  stderr: "",
});

describe("the caps on the names a changed Python source file binds again", () => {
  it("AC-2: a list over the count cap, or one entry over the UTF-16 length cap, leaves only pkg/mod.py unread and the rest still used", async () => {
    const { pythonRunOutcome } = await import("../src/testIndex/pythonOutcome.js");
    const { detectTI12 } = await import("../src/signals/ti12.js");
    const types = (await import("../src/testIndex/pythonTypes.js")) as Record<string, unknown>;
    const { MAX_TEST_NAME_CHARS } = await import("../src/testIndex/types.js");
    const countCap = types.MAX_PYTHON_REBOUND_NAMES;
    expect(Number.isSafeInteger(countCap) && (countCap as number) > 0, "core sets a count cap for the list").toBe(true);

    // 250 characters outside the BMP and one more: 501 UTF-16 code units, 251 code points.
    const long = `${"\u{1D4D0}".repeat(250)}x`;
    expect(long.length).toBe(MAX_TEST_NAME_CHARS + 1);
    const forms: [string, string[]][] = [
      ["more entries than the count cap", Array.from({ length: (countCap as number) + 1 }, (_, i) => `n${i}`)],
      ["one entry over the length cap", [long]],
    ];

    for (const [form, rebound] of forms) {
      const stdout = JSON.stringify([entry(0, rebound), entry(1, ["VERSION"])]);
      const outcome = pythonRunOutcome(spawned(stdout), 0, "python3", 2);
      expect(outcome.available, `${form}: the rest of the output is still used`).toBe(true);
      if (!outcome.available) continue;
      const results = outcome.sources ?? [];
      expect(results, `${form}: one result per source`).toHaveLength(2);
      expect(results[0]?.parsed, `${form}: ${MOD} counts as a source that was not read`).toBe(false);
      expect(results[1]?.parsed, `${form}: ${OTHER} is read`).toBe(true);

      const sources: PythonSourceIndexFile[] = [
        { path: MOD, result: results[0] as PythonSourceIndexFile["result"] },
        { path: OTHER, result: results[1] as PythonSourceIndexFile["result"] },
      ];
      const headMocks: TestModuleMock[] = [
        { callee: "mocker.patch", specifier: "pkg.mod.helper", line: 3 },
        { callee: "mocker.patch", specifier: "pkg.other.helper", line: 4 },
      ];
      const touched = {
        pairs: [{ basePath: TEST, headPath: TEST, base: [], head: [], baseMocks: [], headMocks }],
        added: [],
      };
      const signals = detectTI12(touched, [changed(MOD), changed(OTHER)], sources);
      expect(signals, `${form}: one TI12 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `${form}: severity`).toBe("warn");
      expect(signals[0]?.detail, `${form}: the patch target`).toContain("pkg.mod.helper");
      expect(signals[0]?.detail, `${form}: the unread source`).toContain(MOD);
      for (const signal of signals) expect(signal.detail, `${form}: no signal names ${OTHER}`).not.toContain(OTHER);
    }
  });
});
