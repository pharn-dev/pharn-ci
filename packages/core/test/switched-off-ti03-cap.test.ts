import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// The in-body skip of an existing test takes the mode's level (N1.12). The per-file cap of 20 ranks the findings with
// the `existing` sentence first, then the other block findings (the in-body skips in mode block), then the rest, so a
// warn finding never pushes a block out; in mode warn the in-body skips rank with the other warn findings.

const PATH = "src/many.test.ts";
const COUNT = 21;
const BODY_EXISTING =
  "An unconditional skip call was added at the top of the body of a test that existed before this change, so that test no longer runs.";
const EXISTING =
  "An unconditional skip was added to a test that the diff shows existed before this change, so that test no longer runs.";

const HEADER = ['import { expect, it } from "vitest";', ""];

function baseLines(): string[] {
  const lines = [...HEADER];
  for (let n = 0; n < COUNT; n++) lines.push(`it("t${n}", (ctx) => {`, `  expect(${n}).toBe(${n});`, "});", "");
  lines.push('it("named", () => {', "  expect(1).toBe(1);", "});");
  return lines;
}

function headLines(): string[] {
  const lines = [...HEADER];
  for (let n = 0; n < COUNT; n++) {
    lines.push(`it("t${n}", (ctx) => {`, "  ctx.skip();", `  expect(${n}).toBe(${n});`, "});", "");
  }
  lines.push('it.skip("named", () => {', "  expect(1).toBe(1);", "});");
  return lines;
}

/** A `--unified=0` diff of one file: one hunk over the lines between the common prefix and suffix. */
function diffOf(base: readonly string[], head: readonly string[]): string {
  let start = 0;
  while (start < base.length && start < head.length && base[start] === head[start]) start++;
  let end = 0;
  while (
    end < base.length - start &&
    end < head.length - start &&
    base[base.length - 1 - end] === head[head.length - 1 - end]
  ) {
    end++;
  }
  const removed = base.slice(start, base.length - end);
  const added = head.slice(start, head.length - end);
  return `${[
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    `@@ -${start + 1},${removed.length} +${start + 1},${added.length} @@`,
    ...removed.map((l) => `-${l}`),
    ...added.map((l) => `+${l}`),
  ].join("\n")}\n`;
}

describe("TI03: 21 warn in-body skips and one block skip, one file", () => {
  for (const mode of ["block", "warn"] as const) {
    it(`mode ${mode}: the cap keeps the it.skip finding and the 19 lowest in-body lines`, () => {
      const base = baseLines();
      const head = headLines();
      const report = check({
        version: "0.1.0",
        coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
        diff: { text: diffOf(base, head) },
        repoRoot: "/home/runner/work/demo/demo",
        threshold: 80,
        repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), PATH].sort(),
        testSources: {
          base: { files: [{ path: PATH, text: `${base.join("\n")}\n` }], dropped: [] },
          head: { files: [{ path: PATH, text: `${head.join("\n")}\n` }], dropped: [] },
        },
        testIntegrityMode: { input: mode },
      });
      expectValidReport(report);
      const found = report.testIntegrity.signals.filter((s) => String(s.id) === "TI03");
      expect(found, "the per-file cap").toHaveLength(20);

      const skipLine = head.indexOf('it.skip("named", () => {') + 1;
      const kept = found.find((s) => s.detail === EXISTING);
      expect(kept, "the it.skip finding is kept").toMatchObject({ line: skipLine, severity: mode });

      const inBody = found.filter((s) => s.detail === BODY_EXISTING);
      expect(inBody).toHaveLength(19);
      for (const signal of inBody) expect(signal.severity).toBe(mode);
      const expected = Array.from({ length: 19 }, (_, n) => 4 + 5 * n);
      expect(inBody.map((s) => s.line)).toEqual(expected);
    });
  }
});

describe("TI03: 21 warn conditional skips and one in-body skip of an existing test at the end, one file", () => {
  function lines(side: "base" | "head"): string[] {
    const out = [...HEADER];
    for (let n = 0; n < COUNT; n++) {
      out.push(side === "base" ? `it("c${n}", () => {` : `it.skipIf(flag)("c${n}", () => {`);
      out.push(`  expect(${n}).toBe(${n});`, "});", "");
    }
    out.push('it("last", (ctx) => {');
    if (side === "head") out.push("  ctx.skip();");
    out.push("  expect(1).toBe(1);", "});");
    return out;
  }

  for (const mode of ["block", "warn"] as const) {
    it(`mode ${mode}: the cap keeps the in-body skip only where it blocks`, () => {
      const base = lines("base");
      const head = lines("head");
      const report = check({
        version: "0.1.0",
        coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
        diff: { text: diffOf(base, head) },
        repoRoot: "/home/runner/work/demo/demo",
        threshold: 80,
        repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), PATH].sort(),
        testSources: {
          base: { files: [{ path: PATH, text: `${base.join("\n")}\n` }], dropped: [] },
          head: { files: [{ path: PATH, text: `${head.join("\n")}\n` }], dropped: [] },
        },
        testIntegrityMode: { input: mode },
      });
      expectValidReport(report);
      const found = report.testIntegrity.signals.filter((s) => String(s.id) === "TI03");
      expect(found, "the per-file cap").toHaveLength(20);
      const inBody = found.filter((s) => s.detail === BODY_EXISTING);
      const skipLine = head.indexOf("  ctx.skip();") + 1;
      if (mode === "block") {
        expect(inBody, "the block in-body skip is kept").toEqual([
          expect.objectContaining({ line: skipLine, severity: "block" }),
        ]);
        expect(found.filter((s) => s.severity === "warn")).toHaveLength(19);
      } else {
        expect(inBody, "in mode warn the in-body skip ranks with the other warn findings").toEqual([]);
        for (const signal of found) expect(signal.severity).toBe("warn");
      }
    });
  }
});
