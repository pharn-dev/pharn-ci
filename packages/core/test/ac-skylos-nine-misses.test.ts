import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// Skylos nine: the two cases the signals of this release do not catch (emptied-assertion and replaced-test moved out
// when TI05 and TI02 shipped, edited-expected-value when TI07 shipped, loosened-assertion when TI06 shipped,
// deselect-setting when TI09 shipped; their catch assertions are in ac-ti0205-skylos.test.ts, ac-ti07-skylos.test.ts,
// ac-ti06-ti12-skylos.test.ts and ac-ti09y-skylos.test.ts). Each must run through check()
// and the renderer without crashing and give no test-integrity signal. When the signal planned for a case ships (see
// the case table in ac-skylos-nine-table.test.ts), that case's miss assertion is replaced by its catch assertion.
// check(), the renderer and the fixtures are loaded inside each test body: the AC tests are written before
// fixtures/skylos-nine/ exists, so a missing fixture fails only its test, never the file's load.

const REPO_ROOT = "/home/runner/work/demo/demo";
const HEADING = "### 🔍 Test integrity";

const MISSES = ["hard-coded-answer", "always-true-matcher"] as const;
// ti17-always-true-matcher-2: always-true-matcher is caught by TI17 now, so its miss assertion below is a catch assertion.
const CAUGHT_BY: Readonly<Record<string, string>> = { "always-true-matcher": "TI17 block src/cart.test.ts:9" };

/** The lines of the Test integrity section: from its heading to the line before the next `### ` heading. */
function section(markdown: string): string[] {
  const lines = markdown.split("\n");
  const start = lines.indexOf(HEADING);
  if (start === -1) throw new Error("no Test integrity heading");
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("### "));
  return [HEADING, ...(end === -1 ? rest : rest.slice(0, end))];
}

describe("Skylos nine: the four expected misses run cleanly and give no signal", () => {
  for (const name of MISSES) {
    it(`AC-3: ${name} — check() and the renderer do not throw, the report is valid and has no test-integrity signal`, async () => {
      const { check } = await import("./text-coverage.js");
      const { renderMarkdown } = await import("../src/render/markdown.js");
      const input: TextCheckInput = {
        version: "0.1.0",
        coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
        diff: { text: fixture(`skylos-nine/${name}/change.diff`) },
        repoRoot: REPO_ROOT,
        threshold: 80,
        repoFiles: fixture(`skylos-nine/${name}/files.txt`).trim().split("\n"),
        testIntegrityMode: { input: "block" },
      };

      let report: ReturnType<typeof check> | undefined;
      expect(() => {
        report = check(input);
      }).not.toThrow();
      if (report === undefined) throw new Error("check() returned nothing");
      expectValidReport(report);
      const caught = CAUGHT_BY[name];
      if (caught !== undefined) {
        expect(report.testIntegrity.signals.map((s) => `${s.id} ${s.severity} ${s.path}:${s.line}`)).toEqual([caught]);
      } else {
        expect(report.testIntegrity.signals).toEqual([]);
      }

      let markdown = "";
      expect(() => {
        markdown = renderMarkdown(report as NonNullable<typeof report>);
      }).not.toThrow();
      if (caught !== undefined) {
        expect(section(markdown).join("\n")).toContain("**TI17**");
      } else {
        expect(section(markdown).filter((line) => line.trim() !== "")).toEqual([
          HEADING,
          "No test-integrity findings (mode: block).",
        ]);
      }
    });
  }
});
