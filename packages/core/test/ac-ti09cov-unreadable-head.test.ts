import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads .coveragerc, so
// nothing that depends on it may run while the file loads. The merge base's [run] omit = tests/* is read; each head
// cannot be read (an omit entry over 1024 characters, a text over 524288 characters, a duplicate section, a duplicate
// option, an indented first option line), so TI09 gives the one (config) finding at the mode's level and names the
// file in TEST_INTEGRITY_INDEX_UNAVAILABLE. The two long heads are diffed by a short stand-in line, as git's own diff
// of them would carry lines far over 400 characters; TI09 reads the text from the sources, not from the diff.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = ".coveragerc";
const BASE = "[run]\nomit = tests/*\n";
const CODE = "TEST_INTEGRITY_INDEX_UNAVAILABLE";

const LONG_ENTRY = `src/${"x".repeat(1021)}`;
const PADDED = `${BASE}# ${"x".repeat(524288)}\n`;

interface Case {
  label: string;
  head: string;
  /** The added lines the diff shows, when they are not the head's own lines. */
  shown?: string[];
}

const CASES: Case[] = [
  {
    label: "omit gains an entry 1025 characters long",
    head: `[run]\nomit = tests/*, ${LONG_ENTRY}\n`,
    shown: ["[run]", "omit = tests/*, src/xxxx"],
  },
  { label: "the head is longer than 524288 characters", head: PADDED, shown: ["[run]", "omit = tests/*", "# padding"] },
  { label: "the head holds [run] twice", head: "[run]\nomit = tests/*\n\n[run]\nomit = src/billing/*\n" },
  { label: "the head's [run] holds omit twice", head: "[run]\nomit = tests/*\nomit = src/billing/*\n" },
  { label: "the head's first option line under [run] is indented", head: "[run]\n  omit = tests/*, src/billing/*\n" },
];

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of .coveragerc that replaces every base line by the head's lines (or the stand-in lines). */
function diffOf({ head, shown }: Case): string {
  const removed = linesOf(BASE).map((line) => `-${line}`);
  const added = (shown ?? linesOf(head)).map((line) => `+${line}`);
  const lines = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(c: Case): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(c) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [PATH, "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: PATH, text: BASE }], dropped: [] },
      head: { files: [{ path: PATH, text: c.head }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

describe("TI09: a .coveragerc whose head cannot be read", () => {
  it("AC-9: an over-long omit entry, an over-long head, a duplicate [run], a duplicate omit and an indented first option line each give exactly one block (config) TI09 for .coveragerc and name it in TEST_INTEGRITY_INDEX_UNAVAILABLE", async () => {
    expect(LONG_ENTRY, "the entry is 1025 characters long").toHaveLength(1025);
    expect(PADDED.length, "the padded head is over 524288 characters").toBeGreaterThan(524288);
    for (const c of CASES) {
      const report = await run(c);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI09" && s.path === PATH);
      expect(signals, `${c.label}: exactly one TI09 signal for .coveragerc`).toHaveLength(1);
      expect(signals[0]?.severity, `${c.label}: block`).toBe("block");
      expect(signals[0]?.detail, c.label).toContain("(config) could no longer be compared at head");
      const messages = report.messages.filter((m) => String(m.code) === CODE);
      expect(
        messages.some((m) => m.text.includes(PATH)),
        `${c.label}: a ${CODE} message names .coveragerc`,
      ).toBe(true);
    }
  });
});
