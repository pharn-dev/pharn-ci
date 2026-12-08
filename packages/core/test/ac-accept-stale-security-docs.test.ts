import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-589: the security documentation of the token's new write, the removal of the stale accept label. The files are
// read inside each test body.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
/** White space, line breaks included, collapsed to one space, so a sentence wrapped over lines reads as one. */
const flat = (text: string) => text.replace(/\s+/g, " ").trim();

const REMOVAL = "DELETE /repos/{owner}/{repo}/issues/{n}/labels/{name}";
/** "the removal of the configured accept label", "removes the configured accept label" and the like. */
const REMOVES_CONFIGURED = /remov\w*\s+(?:of\s+)?the configured accept label/i;

/** The lines from the first line that starts with `start` up to the line before the next line matching `end`. */
function block(text: string, start: string, end: RegExp): string {
  const lines = text.split("\n");
  const from = lines.findIndex((line) => line.startsWith(start));
  if (from === -1) throw new Error(`no line starts with ${start}`);
  const rest = lines.slice(from + 1);
  const to = rest.findIndex((line) => end.test(line));
  return [lines[from], ...(to === -1 ? rest : rest.slice(0, to))].join("\n");
}

/** One table row of docs/THREAT-MODEL.md, by its id. */
function threatRow(id: string): string {
  const row = read("docs/THREAT-MODEL.md")
    .split("\n")
    .find((line) => new RegExp(`^\\| ${id}\\s+\\|`).test(line));
  if (row === undefined) throw new Error(`no row ${id}`);
  return row;
}

describe("the security documentation of the stale accept label's removal", () => {
  it("AC-13: THREAT-MODEL row D1 names the token's new write, the removal of the configured accept label, its request and the permission that allows it", () => {
    const d1 = threatRow("D1");
    expect(d1).toContain(REMOVAL);
    expect(d1).toMatch(/configured accept label/i);
    expect(d1).toContain("pull-requests: write");
    expect(d1).toContain("issues: write");
  });

  it("AC-13: THREAT-MODEL row D5 names the request, staleness after a push or a later force push, a removal that never fails the step, and the residual", () => {
    const d5 = threatRow("D5");
    expect(d5).toContain(REMOVAL);
    expect(d5).toMatch(/stale/i);
    expect(d5).toMatch(/force push|head_ref_force_pushed/i);
    expect(d5).toMatch(/never fails the step/i);
    expect(d5).toMatch(/a later run that no push started/i);
    expect(d5).toMatch(/not removed/i);
  });

  it("AC-13: SECURITY.md's data handling and safety.md's Small token footprint name the removal of the configured accept label", () => {
    const handling = flat(block(read("SECURITY.md"), "## Data handling", /^## /));
    expect(handling).toMatch(REMOVES_CONFIGURED);

    const footprint = flat(block(read("docs/safety.md"), "- **Small token footprint.**", /^(- |#|\s*$)/));
    expect(footprint).toMatch(REMOVES_CONFIGURED);
    expect(footprint).toMatch(/stale/i);
  });
});
