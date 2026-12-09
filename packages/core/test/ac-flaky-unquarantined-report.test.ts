import { describe, expect, it } from "vitest";
import type { Report } from "../src/index.js";
import { expectValidReport } from "./schema.js";

// flaky-unquarantined-failures (CORE-419), AC-1: check() writes flaky.unquarantined, the distinct ids of the failed and
// errored tests that are not on the quarantine list, in code-unit order, at most 200, and the report validates against
// schema/report.v2.json. The JUnit results are inline XML in two files.

const COVERAGE = { text: "SF:src/a.ts\nDA:1,1\nend_of_record\n", format: "lcov" as const };
const DIFF = { parsed: [{ path: "src/a.ts", oldPath: "src/a.ts", status: "modified" as const, addedLines: [1] }] };

/** The report's flaky.unquarantined, read without assuming the key is declared on the report's type. */
function unquarantinedOf(report: Report): unknown {
  const flaky: { testCount: number; unquarantined?: unknown } | undefined = report.flaky;
  return flaky?.unquarantined;
}

async function reportOf(files: Array<{ path: string; text: string }>, quarantine: string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const { parseJunitSources } = await import("../src/index.js");
  return check({
    version: "0.8.0",
    coverage: COVERAGE,
    diff: DIFF,
    threshold: null,
    repoFiles: ["AGENTS.md", "src/a.ts"],
    junit: parseJunitSources({ files }),
    quarantine,
  });
}

const FIRST = `<testsuites>
  <testsuite name="one">
    <testcase classname="z.mod" name="fails twice"><failure message="boom"/></testcase>
    <testcase classname="a.mod" name="listed failure"><failure/></testcase>
    <testcase classname="m.mod" name="errors"><error message="ENOENT"/></testcase>
    <testcase classname="b.mod" name="passes"/>
    <testcase classname="c.mod" name="is skipped"><skipped/></testcase>
  </testsuite>
</testsuites>`;

const SECOND = `<testsuites>
  <testsuite name="two">
    <testcase classname="z.mod" name="fails twice"><failure message="boom again"/></testcase>
    <testcase classname="q.mod" name="listed error"><error/></testcase>
    <testcase classname="B.upper" name="fails"><failure/></testcase>
    <testcase classname="é.mod" name="fails"><failure/></testcase>
  </testsuite>
</testsuites>`;

const LISTED = ["a.mod::listed failure", "q.mod::listed error", "b.mod::passes", "not.run::anything"];

describe("flaky.unquarantined in the report", () => {
  it("AC-1: holds each failed or errored test that is not quarantined once, in code-unit order, capped at 200, and validates", async () => {
    const { byCodeUnit } = await import("../src/text.js");

    const mixed = await reportOf(
      [
        { path: "reports/one.xml", text: FIRST },
        { path: "reports/two.xml", text: SECOND },
      ],
      LISTED,
    );
    expectValidReport(mixed);
    const expected = ["B.upper::fails", "m.mod::errors", "z.mod::fails twice", "é.mod::fails"];
    expect([...expected].sort(byCodeUnit)).toEqual(expected);
    expect(unquarantinedOf(mixed)).toEqual(expected);
    const listedIds = new Set(LISTED);
    for (const id of unquarantinedOf(mixed) as string[]) expect(listedIds.has(id), id).toBe(false);
    // The verdict is not moved by test results.
    expect(mixed.verdict).not.toBe("fail");

    // 250 distinct failed ids that are not on the list, written in reverse order, and one listed failure.
    const names = Array.from({ length: 250 }, (_, i) => `t${String(i).padStart(3, "0")}`);
    const cases = [...names]
      .reverse()
      .map((name) => `<testcase classname="c" name="${name}"><failure/></testcase>`)
      .join("");
    const many = `<testsuite name="many"><testcase classname="a" name="listed"><failure/></testcase>${cases}</testsuite>`;
    const capped = await reportOf([{ path: "reports/many.xml", text: many }], ["a::listed"]);
    expectValidReport(capped);
    const all = names.map((name) => `c::${name}`).sort(byCodeUnit);
    expect(unquarantinedOf(capped)).toEqual(all.slice(0, 200));
    expect(unquarantinedOf(capped)).toHaveLength(200);
    expect(unquarantinedOf(capped) as string[]).not.toContain("a::listed");
  });
});
