import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expectValidReport, validateReport } from "./schema.js";

// changes-list (CORE-466), AC-9: schema/report.v2.json describes the optional top-level `changes` (since 0.13.0), every
// report check() gives for a fixture diff under fixtures/changes/ carries it and validates, and the schema rejects a
// status outside the four, a `binary` of false, a bare number as a range, a `truncated` of 0 and a negative hunk
// position. check() (through text-coverage.ts) is loaded and the fixtures and the schema are read inside the test body:
// the test is written before the build adds `changes` to the schema and writes the fixtures.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

type Json = Record<string, unknown>;

/** The fixture diffs the SPEC's criteria name; the directory may hold more. */
const NAMED = [
  "added",
  "binary",
  "deleted",
  "modified",
  "no-counts",
  "ranges",
  "rename-edited",
  "rename-pure",
  "two-files",
  "unknown-to-coverage",
].map((name) => `${name}.diff`);

describe("the schema of changes (CORE-466)", { timeout: 60_000 }, () => {
  it("AC-9: every fixture report carries changes and validates, the schema's changes description says since 0.13.0, and the schema rejects the five altered copies of the modified.diff report", async () => {
    const { check } = await import("./text-coverage.js");
    const coverage = read("fixtures/changes/math.info");
    const repoFiles = read("fixtures/changes/files.txt").trim().split("\n");
    const diffs = readdirSync(new URL("fixtures/changes/", ROOT))
      .filter((name) => name.endsWith(".diff"))
      .sort();
    for (const name of NAMED) expect(diffs, "the fixture diffs").toContain(name);

    const reports = new Map<string, Json>();
    for (const name of diffs) {
      const report = check({
        version: "0.1.0",
        coverage: { text: coverage, format: "lcov" },
        diff: { text: read(`fixtures/changes/${name}`) },
        threshold: null,
        repoFiles,
      });
      expect(Object.hasOwn(report, "changes"), `${name}: the report has a changes key`).toBe(true);
      expectValidReport(report);
      reports.set(name, report as unknown as Json);
    }

    const schema = JSON.parse(read("schema/report.v2.json")) as {
      properties: Record<string, { description?: string }>;
    };
    expect(schema.properties.changes?.description ?? "", "the changes description").toContain("since 0.13.0");

    const modified = reports.get("modified.diff");
    expect(modified, "the modified.diff report").toBeDefined();
    /** A copy of the modified.diff report with one change made to its `changes`. */
    const altered = (change: (changes: { files: Json[]; truncated?: number }) => void): Json => {
      const copy = structuredClone(modified) as Json;
      change(copy.changes as { files: Json[]; truncated?: number });
      return copy;
    };
    const entry = (changes: { files: Json[] }) => changes.files[0] as Json;
    const copies: Array<[string, Json]> = [
      [
        "status copied",
        altered((c) => {
          entry(c).status = "copied";
        }),
      ],
      [
        "binary false",
        altered((c) => {
          entry(c).binary = false;
        }),
      ],
      [
        "addedLines [4]",
        altered((c) => {
          entry(c).addedLines = [4];
        }),
      ],
      [
        "truncated 0",
        altered((c) => {
          c.truncated = 0;
        }),
      ],
      [
        "oldStart -1",
        altered((c) => {
          ((entry(c).hunks as Json[])[0] as Json).oldStart = -1;
        }),
      ],
    ];
    for (const [label, copy] of copies) expect(validateReport(copy), `the schema rejects ${label}`).toBe(false);
  });
});
