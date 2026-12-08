import { describe, expect, it } from "vitest";
import type { PolicyDocument } from "../src/policy/types.js";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { withoutFix } from "./without-fix.js";

// policy-codex-mcp (N6.5, CORE-585). Each case under fixtures/policy-settings/codex/ holds policy.json, files.json (repo
// path -> text file in the case directory) and, when the change edits files, edits.json. The TOML is stored as
// `*.toml.txt`, so this repository tracks no decoy `.codex/config.toml`.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CODEX = ".codex/config.toml";
const BS = String.fromCharCode(92);
const FORBIDDEN = "MCP server matches forbidden entry ";
const UNLISTED = "MCP server is not on the policy's allowlist";

type Case = { document: PolicyDocument; map: Record<string, string>; edits: string[]; read: (file: string) => string };

function loadCase(name: string): Case {
  const read = (file: string) => fixture(`policy-settings/codex/${name}/${file}`);
  let edits: string[] = [];
  try {
    edits = JSON.parse(read("edits.json")) as string[];
  } catch {
    edits = [];
  }
  return {
    document: JSON.parse(read("policy.json")) as PolicyDocument,
    map: JSON.parse(read("files.json")) as Record<string, string>,
    edits,
    read,
  };
}

const modify = (path: string) =>
  [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    "@@ -1,2 +1,2 @@",
    '-model = "o3"',
    '+model = "o4"',
    " [mcp_servers.docs]",
  ].join("\n");

async function run(c: Case, document: PolicyDocument = c.document): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const files = Object.entries(c.map).map(([path, from]) => ({ path, text: c.read(from) }));
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("golden/coverage.info"), format: "lcov" },
    diff: { text: c.edits.length === 0 ? fixture("diff/empty.diff") : `${c.edits.map(modify).join("\n")}\n` },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: ["AGENTS.md", "policy/org.json", "src/a.ts", ...Object.keys(c.map)],
    policy: { source: "file", version: null, path: "policy/org.json", document },
    policySettingsSources: { files, dropped: [] },
  });
  expectValidReport(report);
  return report;
}

const of = (report: Report, id: string) => withoutFix((report.policy?.violations ?? []).filter((v) => v.id === id));
const invalid = (report: Report) => report.messages.filter((m) => m.code === "POLICY_SETTINGS_INVALID");
const lineOf = (text: string, needle: string): number => {
  const i = text.split("\n").findIndex((l) => l.includes(needle));
  if (i === -1) throw new Error(`no line holds ${needle}`);
  return i + 1;
};

describe("policy-codex-mcp fixture cases", { timeout: 60_000 }, () => {
  it("violates-forbidden-header: the forbidden server is one P05 at its header, and P09 blocks the edit", async () => {
    const c = loadCase("violates-forbidden-header");
    const report = await run(c);
    expect(of(report, "P05")).toEqual([
      {
        id: "P05",
        severity: "block",
        path: CODEX,
        line: lineOf(c.read("codex-config.toml.txt"), "[mcp_servers.evil-fetch]"),
        detail: `${FORBIDDEN}evil-*`,
      },
    ]);
    expect(of(report, "P09").some((v) => v.detail === "this change edits a file that fails P05")).toBe(true);
    expect(report.verdict).toBe("fail");
  });

  it("violates-forbidden-header under only forbidden_permissions: the file is not read, so no P05 and no problem", async () => {
    const c = loadCase("violates-forbidden-header");
    const report = await run(c, { version: 1, setup: { forbidden_permissions: ["Bash(*)"] } });
    expect(of(report, "P05")).toEqual([]);
    expect(invalid(report)).toEqual([]);
  });

  it("violates-unlisted-server: one P04 at the unlisted server's own header", async () => {
    const c = loadCase("violates-unlisted-server");
    const report = await run(c);
    expect(of(report, "P04")).toEqual([
      {
        id: "P04",
        severity: "block",
        path: CODEX,
        line: lineOf(c.read("codex-config.toml.txt"), "[mcp_servers.search]"),
        detail: UNLISTED,
      },
    ]);
  });

  it("violates-key-forms: seven naming forms give seven P05, six at the root file and one at the nested file", async () => {
    const c = loadCase("violates-key-forms");
    const root = c.read("codex-config.toml.txt");
    // The escape is really in the text: a backslash, and the quoted header does not spell the name plainly.
    expect(root.includes(BS)).toBe(true);
    expect(root).not.toContain('."escaped"]');
    const report = await run(c);
    const p05 = of(report, "P05");
    expect(p05.filter((v) => v.path === CODEX).map((v) => v.detail.slice(FORBIDDEN.length))).toEqual([
      "inline-one",
      "dotted-one",
      "quoted basic",
      "quoted literal",
      "escaped",
      "sub-only",
    ]);
    expect(p05.filter((v) => v.path === "pkg/a/.codex/config.toml")).toHaveLength(1);
    expect(p05).toHaveLength(7);
  });

  it("violates-disabled-server: a server with enabled = false is still judged", async () => {
    const c = loadCase("violates-disabled-server");
    const report = await run(c);
    expect(of(report, "P05").map((v) => v.detail)).toEqual([`${FORBIDDEN}evil`]);
  });

  it("complies-allowed-server and complies-no-mcp-servers: no P04, no P05, no POLICY_SETTINGS_INVALID", async () => {
    for (const name of ["complies-allowed-server", "complies-no-mcp-servers"]) {
      const report = await run(loadCase(name));
      expect(of(report, "P04"), name).toEqual([]);
      expect(of(report, "P05"), name).toEqual([]);
      expect(invalid(report), name).toEqual([]);
    }
  });

  it("complies-lookalike-paths: codex/config.toml and .codex/config.toml.bak are not read", async () => {
    const report = await run(loadCase("complies-lookalike-paths"));
    expect(of(report, "P05")).toEqual([]);
    expect(invalid(report)).toEqual([]);
  });

  it("unreadable-array-table and unreadable-multiline-header: not-toml error and a P09 block on the edit", async () => {
    for (const name of ["unreadable-array-table", "unreadable-multiline-header"]) {
      const report = await run(loadCase(name));
      const messages = invalid(report);
      expect(messages, name).toHaveLength(1);
      expect(messages[0]?.level, name).toBe("error");
      expect(messages[0]?.text, name).toContain(CODEX);
      expect(messages[0]?.text, name).toContain("`not-toml`");
      expect(
        of(report, "P09").some((v) => v.severity === "block" && v.path === CODEX),
        name,
      ).toBe(true);
      expect(report.verdict, name).toBe("fail");
    }
  });
});
