import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426: TI14 decides from the config's committed copies when it is given both and they parse, and reads the diff
// lines otherwise. Inputs are in fixtures/ti14-committed-copies/; `block-threshold-emptied.diff` is read, never edited.

const CONFIG = ".pharn/ci.yml";
const REPO_ROOT = "/home/runner/work/demo/demo";
const copy = (name: string) => fixture(`ti14-committed-copies/${name}`);

const LOWERED = (from: string, to: string) => `Coverage threshold lowered from ${from} to ${to}.`;
const EXCLUSION =
  "A coverage exclusion was added to the check config, so changed files it matches leave diff coverage.";

type Copies = { base: string | null; head: string | null };

async function ti14(diff: string, options: { committed?: Copies; exclude?: string[] } = {}) {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: fixture("test-files-deleted/files.txt").trim().split("\n"),
    testIntegrityMode: { input: "block" },
    ...(options.exclude === undefined ? {} : { exclude: options.exclude }),
    ...(options.committed === undefined ? {} : { committedConfigCopies: options.committed }),
  });
  expectValidReport(report);
  return report.testIntegrity.signals
    .filter((signal) => String(signal.id) === "TI14")
    .map((signal) => ({ severity: signal.severity, path: signal.path, line: signal.line, detail: signal.detail }));
}

const signal = (line: number | null, detail: string) => ({ severity: "block", path: CONFIG, line, detail });

/** A diff of line 2 of the config, with the removed line as given (it is cut at 400 characters by the diff reader). */
const lineTwoDiff = (removed: string, added: string) =>
  [
    `diff --git a/${CONFIG} b/${CONFIG}`,
    "index 1111111..2222222 100644",
    `--- a/${CONFIG}`,
    `+++ b/${CONFIG}`,
    "@@ -2 +2 @@ coverage:",
    `-${removed}`,
    `+${added}`,
    "",
  ].join("\n");

describe("TI14 decided from the committed copies", () => {
  it("gives today's signal byte for byte when the line reader and the copies agree (90.50 to 080)", async () => {
    const committed = { base: copy("decimals-base.yml"), head: copy("decimals-head.yml") };
    const without = await ti14(copy("decimals.diff"));
    const withCopies = await ti14(copy("decimals.diff"), { committed });
    expect(without).toEqual([signal(4, LOWERED("90.50", "080"))]);
    expect(withCopies).toEqual(without);
  });

  it("a lowered threshold is reported on the line the head copy has it", async () => {
    const committed = { base: copy("base.yml"), head: copy("lowered.yml") };
    expect(await ti14(copy("lowered.diff"), { committed })).toEqual([signal(4, LOWERED("90", "50"))]);
  });

  it("an emptied threshold is a removed one on the line it had at the merge base; without the copies it cannot compare", async () => {
    const diff = fixture("test-integrity/TI14/block-threshold-emptied.diff");
    const committed = { base: copy("base.yml"), head: copy("emptied.yml") };
    expect(await ti14(diff, { committed })).toEqual([signal(4, "Coverage threshold removed (it was 90).")]);
    expect(await ti14(diff)).toEqual([
      signal(4, "Coverage threshold changed from 90 to a value this check cannot compare."),
    ]);
  });

  it("a removed threshold line is a removed threshold", async () => {
    const diff = [
      `diff --git a/${CONFIG} b/${CONFIG}`,
      "index 1111111..2222222 100644",
      `--- a/${CONFIG}`,
      `+++ b/${CONFIG}`,
      "@@ -4 +3,0 @@ coverage:",
      "-  threshold: 90",
      "",
    ].join("\n");
    const committed = { base: copy("base.yml"), head: copy("removed.yml") };
    expect(await ti14(diff, { committed })).toEqual([signal(4, "Coverage threshold removed (it was 90).")]);
  });

  it("a deleted config (a null head copy) is a removed threshold", async () => {
    const diff = fixture("test-integrity/TI14/block-config-deleted.diff");
    const withCopies = await ti14(diff, { committed: { base: copy("base.yml"), head: null } });
    expect(withCopies).toHaveLength(1);
    expect(withCopies[0]?.detail).toMatch(/^Coverage threshold removed \(it was \d+/);
  });

  it("with a coverage.file item equal to an exclusion and a real new exclusion, the finding is on the new exclusion's line", async () => {
    const committed = { base: copy("mixed-base.yml"), head: copy("mixed-head.yml") };
    const options = { exclude: ["src/gen/**"] };
    expect(await ti14(copy("mixed.diff"), { ...options, committed })).toEqual([signal(7, EXCLUSION)]);
    expect(await ti14(copy("mixed.diff"), options)).toEqual([signal(4, EXCLUSION)]);
  });

  it("an item added to coverage.file that equals an exclusion is no exclusion; the same list is not widened", async () => {
    const committed = {
      base: copy("mixed-base.yml"),
      head: copy("mixed-head.yml").replace("    - src/legacy/**\n", ""),
    };
    const diff = [
      `diff --git a/${CONFIG} b/${CONFIG}`,
      "index 1111111..2222222 100644",
      `--- a/${CONFIG}`,
      `+++ b/${CONFIG}`,
      "@@ -3,0 +4 @@ coverage:",
      "+    - src/gen/**",
      "",
    ].join("\n");
    expect(await ti14(diff, { exclude: ["src/gen/**"] })).toEqual([signal(4, EXCLUSION)]);
    expect(await ti14(diff, { exclude: ["src/gen/**"], committed })).toEqual([]);
  });

  it("writes a number only a parsed copy gives in plain decimal form, never in exponent form", async () => {
    const padded = (value: string) => `  threshold:${" ".repeat(400)}${value}`;
    const diff = lineTwoDiff(padded("0.00000015"), "  threshold: 0");
    const committed = { base: `coverage:\n${padded("0.00000015")}\n`, head: "coverage:\n  threshold: 0\n" };
    expect(await ti14(diff, { committed })).toEqual([signal(2, LOWERED("0.00000015", "0"))]);

    // The shortest decimal that reads back as the same number: trailing zeros are dropped.
    const diff2 = lineTwoDiff(padded("92.50"), "  threshold: 50");
    const committed2 = { base: `coverage:\n${padded("92.50")}\n`, head: "coverage:\n  threshold: 50\n" };
    expect(await ti14(diff2, { committed: committed2 })).toEqual([signal(2, LOWERED("92.5", "50"))]);
  });

  it("a padded base lowered to a padded head that is higher gives no finding", async () => {
    const padded = (value: string) => `  threshold:${" ".repeat(400)}${value}`;
    const diff = lineTwoDiff("  threshold: 80", padded("90"));
    const committed = { base: "coverage:\n  threshold: 80\n", head: `coverage:\n${padded("90")}\n` };
    expect(await ti14(diff, { committed })).toEqual([]);
    expect(await ti14(diff)).toHaveLength(1);
  });

  describe("falls back to the diff lines", () => {
    const lowered = [signal(4, LOWERED("90", "50"))];

    it("when the field is absent", async () => {
      expect(await ti14(copy("lowered.diff"))).toEqual(lowered);
    });

    it("when the head copy does not parse", async () => {
      const committed = { base: copy("base.yml"), head: copy("unparseable.yml") };
      expect(await ti14(copy("lowered.diff"), { committed })).toEqual(lowered);
      expect(await ti14(copy("lowered.diff"), { committed })).toEqual(await ti14(copy("lowered.diff")));
    });

    it("when the base copy does not parse", async () => {
      const committed = { base: copy("unparseable.yml"), head: copy("base.yml") };
      expect(await ti14(copy("lowered.diff"), { committed })).toEqual(lowered);
    });

    it("when the config is renamed onto the config path", async () => {
      const committed = { base: copy("base.yml"), head: copy("base.yml") };
      const diff = copy("renamed-lowered.diff");
      expect(await ti14(diff, { committed })).toEqual(lowered);
      expect(await ti14(diff, { committed })).toEqual(await ti14(diff));
    });

    it("when git shows the config as binary", async () => {
      const diff = [
        `diff --git a/${CONFIG} b/${CONFIG}`,
        "index 1111111..2222222 100644",
        `Binary files a/${CONFIG} and b/${CONFIG} differ`,
        "",
      ].join("\n");
      const committed = { base: copy("base.yml"), head: copy("base.yml") };
      const without = await ti14(diff);
      expect(without).toHaveLength(1);
      expect(await ti14(diff, { committed })).toEqual(without);
    });
  });
});
