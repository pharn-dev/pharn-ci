import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-14: the new run of the 600 frozen TypeScript pull requests.
// The command docs/PRECISION.md names runs on the committed review CSV, exits 0, and shows the long-line cut under the
// bar a blocking rule must stay under (fewer than 6 block PRs, a false-block rate under 1.0 %). The section written for
// this change states the count, the rate, the measured code and the command. Everything is read and run inside the
// test body: the build writes the CSV and the section after this test is written.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const CSV = "docs/precision/f7-tail-scan/review-ts.csv";
const COMMAND = `node scripts/corpus-rate.mjs ${CSV}`;
const HEADING = "### TEST_INTEGRITY_TEXT_TRUNCATED long-line tail scan (F7)";

/** The corpus-rate run: its exit status and its standard output, whether it exits 0 or not. */
function corpusRate(): { status: number; stdout: string; stderr: string } {
  try {
    const stdout = execFileSync(process.execPath, ["scripts/corpus-rate.mjs", CSV], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { status: 0, stdout, stderr: "" };
  } catch (error) {
    const failed = error as { status?: number | null; stdout?: string; stderr?: string };
    return { status: failed.status ?? -1, stdout: failed.stdout ?? "", stderr: failed.stderr ?? "" };
  }
}

/** docs/PRECISION.md: the section under HEADING, up to the next heading, whitespace folded. */
function section(): string {
  const all = readFileSync(`${ROOT}docs/PRECISION.md`, "utf8").split("\n");
  const start = all.findIndex((line) => line.trimEnd() === HEADING);
  expect(start, `docs/PRECISION.md has \`${HEADING}\``).toBeGreaterThanOrEqual(0);
  const after = all.slice(start + 1);
  const end = after.findIndex((line) => /^#{1,6} /.test(line));
  return (end === -1 ? after : after.slice(0, end)).join("\n").replace(/\s+/g, " ").trim();
}

/** The cells of the `| TEXT_TRUNCATED |` table line, or null when corpus-rate printed none (no block row). */
function textTruncatedRow(stdout: string): { blockPrs: number; rate: number; rateText: string } | null {
  const lines = stdout.split("\n").map((line) => line.replace(/\r$/, "").trimEnd());
  const rows = lines.filter((line) => line.startsWith("| TEXT_TRUNCATED |"));
  expect(rows.length, "at most one TEXT_TRUNCATED line").toBeLessThanOrEqual(1);
  const row = rows[0];
  if (row === undefined) return null;
  // | Signal | Block PRs | TP | FP | Unclear | Unreviewed | False-block rate | Decision |
  const cells = row
    .split("|")
    .slice(1, -1)
    .map((cell) => cell.trim());
  const rateText = cells[6] ?? "";
  return { blockPrs: Number(cells[1]), rate: Number.parseFloat(rateText), rateText };
}

describe("F7: the re-run of the 600 frozen TypeScript pull requests", () => {
  it("AC-14: corpus-rate on the committed CSV prints 600 PRs and a long-line cut under the bar, and PRECISION.md states the count, rate, code and command", () => {
    const run = corpusRate();
    expect(run.status, `corpus-rate exit; stderr: ${run.stderr}`).toBe(0);
    expect(run.stdout).toContain("PRs: 600 (errors: 0)");
    const row = textTruncatedRow(run.stdout);
    const blockPrs = row?.blockPrs ?? 0;
    if (row !== null) {
      expect(Number.isInteger(row.blockPrs), `block PRs: ${row.blockPrs}`).toBe(true);
      expect(row.blockPrs, "TEXT_TRUNCATED block PRs").toBeLessThan(6);
      expect(Number.isNaN(row.rate), `rate cell: ${row.rateText}`).toBe(false);
      expect(row.rate, "TEXT_TRUNCATED false-block rate").toBeLessThan(1);
    }

    const text = section();
    expect(text, "the section names the CSV").toContain(CSV);
    expect(text, "the section gives the reproducing command").toContain(COMMAND);
    expect(text, "the section names the measured code").toMatch(/base `?ad105d9`? plus this change/);
    expect(text, "the section says the measured code is the pull request's head").toContain("pull request's head");
    expect(text, "the section states how many of the 600 PRs still carry the error").toMatch(
      new RegExp(`\\b${blockPrs} of (the )?600\\b`),
    );
    expect(text, "the section names the message").toContain("TEST_INTEGRITY_TEXT_TRUNCATED");
    const rates = [...text.matchAll(/(\d+(?:\.\d+)?) ?%/g)].map((m) => Number.parseFloat(m[1] as string));
    expect(text, "the section states a false-block rate").toMatch(/false-block rate/i);
    expect(
      rates.some((rate) => rate < 1),
      `a stated rate under 1 %: ${rates.join(", ")}`,
    ).toBe(true);
    if (row !== null) {
      const measured = row.rateText.replace(/ ?%$/, "").replace(".", "\\.");
      expect(text, `the section states the measured rate ${row.rateText}`).toMatch(new RegExp(`\\b${measured} ?%`));
    }
  });
});
