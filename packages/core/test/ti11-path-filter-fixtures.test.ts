import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { FIXTURES } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-622. The case directories `block-filter-*` and `pass-filter-*` of fixtures/test-integrity/TI11/ hold change.diff
// and, when both copies are given, base/<path>.txt and head/<path>.txt.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const TI11 = `${FIXTURES}test-integrity/TI11`;
const READABLE = "now matches every path";
const UNREAD = "could not be read in full";

type Kind = "readable" | "fallback";

/** Each `block-filter-*` case: the line of its one signal and whether the workflow was read in full. */
const BLOCK: Record<string, { line: number; kind: Kind }> = {
  "block-filter-anchor-head": { line: 4, kind: "fallback" },
  "block-filter-comment-lines": { line: 5, kind: "readable" },
  "block-filter-fallback-items-then-unseen": { line: 4, kind: "fallback" },
  "block-filter-ignore-all": { line: 4, kind: "readable" },
  "block-filter-negation-removed": { line: 4, kind: "readable" },
  "block-filter-no-sources": { line: 4, kind: "fallback" },
  "block-filter-paths-empty-target": { line: 4, kind: "readable" },
  "block-filter-removed-unreadable-head": { line: 5, kind: "fallback" },
};

const PASS: readonly string[] = [
  "pass-filter-already-total-comment",
  "pass-filter-already-total-respelled",
  "pass-filter-branches-all",
  "pass-filter-cargo-test",
  "pass-filter-comment-glob",
  "pass-filter-empty-trigger-untouched",
  "pass-filter-fallback-empty-key-items",
  "pass-filter-github-root",
  "pass-filter-ignore-docs",
  "pass-filter-ignore-negated",
  "pass-filter-ignore-slash-glob",
  "pass-filter-ignore-star",
  "pass-filter-make-test",
  "pass-filter-matrix-include",
  "pass-filter-nested-workflow-dir",
  "pass-filter-paths-negation-first",
  "pass-filter-paths-null",
  "pass-filter-paths-src",
  "pass-filter-paths-tilde",
  "pass-filter-push-only",
  "pass-filter-run-echo-glob",
  "pass-filter-tags-all",
  "pass-filter-with-path-glob",
];

interface Side {
  files: { path: string; text: string }[];
  dropped: never[];
}

function readSide(dir: string, crlf: boolean): Side | null {
  if (!existsSync(dir)) return null;
  const names = readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => statSync(join(dir, name)).isFile() && name.endsWith(".txt"))
    .sort();
  return {
    files: names.map((name) => {
      const text = readFileSync(join(dir, name), "utf8");
      return { path: name.slice(0, -".txt".length), text: crlf ? text.split("\n").join("\r\n") : text };
    }),
    dropped: [],
  };
}

function run(name: string, mode: "block" | "warn", crlf = false): Report {
  const dir = `${TI11}/${name}`;
  const base = readSide(join(dir, "base"), crlf);
  const head = readSide(join(dir, "head"), crlf);
  const empty: Side = { files: [], dropped: [] };
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: readFileSync(join(dir, "change.diff"), "utf8") },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["src/cart.ts", ...(head?.files.map((file) => file.path) ?? [".github/workflows/ci.yml"])],
    testIntegrityMode: { input: mode },
    ...(base === null && head === null ? {} : { testSources: { base: base ?? empty, head: head ?? empty } }),
  });
  expectValidReport(report);
  return report;
}

const ti11 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");

describe("TI11 path filter fixtures", () => {
  it("the case directories are exactly the table", () => {
    const names = readdirSync(TI11, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && /^(?:block|pass)-filter-/.test(entry.name))
      .map((entry) => entry.name)
      .sort();
    expect(names).toEqual([...Object.keys(BLOCK), ...PASS].sort());
  });

  for (const [name, expected] of Object.entries(BLOCK)) {
    it(`${name}: one signal at line ${expected.line} (${expected.kind}), block in mode block and warn in mode warn`, () => {
      for (const [mode, severity] of [
        ["block", "block"],
        ["warn", "warn"],
      ] as const) {
        const signals = ti11(run(name, mode));
        expect(signals, `${name} in ${mode}`).toHaveLength(1);
        expect(signals[0], `${name} in ${mode}`).toMatchObject({
          path: ".github/workflows/ci.yml",
          line: expected.line,
          severity,
        });
        if (expected.kind === "readable") {
          expect(signals[0]?.detail).toContain(READABLE);
          expect(signals[0]?.detail).not.toContain(UNREAD);
        } else {
          expect(signals[0]?.detail).toContain(UNREAD);
        }
      }
    });
  }

  for (const name of PASS) {
    it(`${name}: no TI11 signal`, () => {
      expect(ti11(run(name, "block"))).toEqual([]);
    });
  }

  it("block-filter-ignore-all with both copies as CRLF gives the readable signal at the same line", () => {
    const signals = ti11(run("block-filter-ignore-all", "block", true));
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ line: 4, severity: "block" });
    expect(signals[0]?.detail).toContain(READABLE);
  });
});
