import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// policy-codex-mcp (N6.5, CORE-585), AC-16 and AC-17. The documents say which agents' configuration each policy rule
// reads, what is still missed for Codex, how the TOML of `.codex/config.toml` is read, and the CHANGELOG names the fix.
// The files are read as text at HEAD; wrapped prose is read with its line breaks taken as spaces. Each statement is
// looked for with the words it must hold; the wording around them is free.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8").replace(/\r\n/g, "\n");
const CODEX = ".codex/config.toml";
const fold = (text: string) => text.replace(/\s+/g, " ").trim();

/** The section from `heading` (a whole line) to the next heading of the same or a higher level. */
function section(text: string, heading: string): string {
  const lines = text.split("\n");
  const start = lines.indexOf(heading);
  if (start === -1) throw new Error(`no "${heading}" heading`);
  const level = (heading.match(/^#+/)?.[0] ?? "").length;
  const end = lines.findIndex((line, i) => {
    if (i <= start) return false;
    const hashes = line.match(/^(#+) /)?.[1];
    return hashes !== undefined && hashes.length <= level;
  });
  return lines.slice(start + 1, end === -1 ? undefined : end).join("\n");
}

/** The Markdown tables of `text` outside code fences: each a list of rows, each row a list of trimmed cells. */
function tables(text: string): string[][][] {
  const out: string[][][] = [];
  let current: string[][] | null = null;
  let fenced = false;
  for (const line of text.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (!fenced && line.trimStart().startsWith("|")) {
      const cells = line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim());
      if (current === null) {
        current = [];
        out.push(current);
      }
      current.push(cells);
    } else {
      current = null;
    }
  }
  return out;
}

/** The passages of a Markdown text: its blocks between blank lines, split again at each top-level bullet, folded. */
function passages(markdown: string): string[] {
  const out: string[] = [];
  for (const block of markdown.split(/\n[ \t]*\n/)) {
    let current: string[] = [];
    for (const line of block.split("\n")) {
      if (/^[-*] /.test(line) && current.length > 0) {
        out.push(fold(current.join(" ")));
        current = [];
      }
      current.push(line.trim());
    }
    if (current.length > 0) out.push(fold(current.join(" ")));
  }
  return out;
}

const RULE_ROWS = ["P02", "P03", "P04", "P05", "P06", "P08", "P09", "P11", "P13"];
const ANY_AGENT = /whatever the agent|any agent|every agent|all agents|agent-agnostic|regardless of the agent/i;

describe("the documents say which agents' configuration each policy rule reads (CORE-585)", () => {
  it("AC-16: docs/policy.md holds one rule-by-rule table naming what P02 to P13 read, and Policy mode names .codex/config.toml and no longer says P02 to P06 read JSON only", () => {
    const policy = read("docs/policy.md");
    const ruleId = (cell: string) => cell.replace(/[*`_]/g, "").trim();
    const ruleTables = tables(policy).filter((rows) => rows.some((row) => /^P\d\d$/.test(ruleId(row[0] ?? ""))));
    expect(ruleTables, "exactly one rule-by-rule table").toHaveLength(1);
    const rows = ruleTables[0] as string[][];
    const row = (id: string): string => {
      const found = rows.filter((r) => ruleId(r[0] ?? "") === id);
      expect(found, `one ${id} row`).toHaveLength(1);
      return (found[0] as string[]).join(" | ");
    };
    for (const id of RULE_ROWS) row(id);

    for (const id of ["P02", "P03", "P06"]) {
      const text = row(id);
      expect(text, `${id} names the Claude Code settings files`).toContain(".claude/settings.json");
      expect(text, `${id} does not name ${CODEX}`).not.toContain(CODEX);
    }
    for (const id of ["P04", "P05"]) {
      const text = row(id);
      expect(/\.claude\/settings|Claude Code settings/i.test(text), `${id} names the Claude Code settings`).toBe(true);
      for (const path of [".mcp.json", ".cursor/mcp.json", ".vscode/mcp.json", CODEX]) {
        expect(text, `${id} names ${path}`).toContain(path);
      }
    }
    const p08 = row("P08");
    expect(p08, "P08 names setup.forbidden_files").toContain("setup.forbidden_files");
    expect(/path pattern/i.test(p08), "P08 matches path patterns").toBe(true);
    expect(/tracked/i.test(p08), "P08 matches over the tracked files").toBe(true);
    expect(ANY_AGENT.test(p08), "P08 holds whatever the agent").toBe(true);
    const p11 = row("P11");
    expect(p11, "P11 names agents.protected_paths").toContain("agents.protected_paths");
    expect(/path pattern/i.test(p11), "P11 matches path patterns").toBe(true);
    expect(/agent pull request|agent PR/i.test(p11), "P11 matches over an agent pull request's paths").toBe(true);
    expect(ANY_AGENT.test(p11), "P11 holds whatever the agent").toBe(true);
    const p09 = row("P09");
    expect(/no (path )?pattern of its own/i.test(p09), "P09 has no pattern of its own").toBe(true);
    expect(/\breads?\b/i.test(p09), "P09 names what it reads").toBe(true);
    const p13 = row("P13");
    for (const word of [".claude/settings.json", ".mcp.json", "CODEOWNERS"]) {
      expect(p13, `P13 names its class ${word}`).toContain(word);
    }
    expect(/workflow/i.test(p13), "P13 names its workflow class").toBe(true);
    expect(p13, `P13 does not name ${CODEX}`).not.toContain(CODEX);

    const mode = fold(section(policy, "## Policy mode"));
    expect(mode, `Policy mode names ${CODEX}`).toContain(CODEX);
    expect(
      /P02 (to|–|-) ?P06[^.]{0,40}\bJSON only\b/.test(mode),
      "Policy mode no longer says P02 to P06 read JSON only",
    ).toBe(false);
  });

  it("AC-17: LIMITS names the Codex misses and the patterns that can guard them, THREAT-MODEL row C5 covers the TOML reader, and one Unreleased CHANGELOG bullet names .codex/config.toml, P04 and P05", () => {
    const limits = passages(section(read("docs/LIMITS.md"), "### What P02–P06 miss"));
    const unjudged = limits.filter(
      (p) =>
        /approval policy/i.test(p) &&
        /sandbox/i.test(p) &&
        p.includes(".codex/rules/") &&
        p.includes(".codex/hooks.json") &&
        /no (policy )?rule|not judged|judged by no/i.test(p),
    );
    expect(
      unjudged.length,
      "a passage says Codex's approval policy, sandbox, rules and hooks are judged by no rule",
    ).toBeGreaterThan(0);
    expect(
      unjudged.some(
        (p) =>
          p.includes("setup.forbidden_files") &&
          p.includes("P08") &&
          p.includes("agents.protected_paths") &&
          p.includes("P11"),
      ),
      "that passage names setup.forbidden_files (P08) and agents.protected_paths (P11)",
    ).toBe(true);
    expect(
      limits.some(
        (p) =>
          /codex/i.test(p) &&
          /\bname\b/i.test(p) &&
          /\bcommand\b/i.test(p) &&
          /\barguments?\b|\bargs\b/i.test(p) &&
          /\burl\b/i.test(p) &&
          /\bonly\b|\bnever\b/i.test(p),
      ),
      "a passage says only a Codex server's name is read, never its command, arguments or URL",
    ).toBe(true);
    expect(
      limits.some((p) => p.includes("P13") && p.includes(CODEX) && /(does not|doesn't|never) compare/i.test(p)),
      `a passage says P13 does not compare ${CODEX}`,
    ).toBe(true);

    const rows = read("docs/THREAT-MODEL.md")
      .split("\n")
      .filter((line) => /^\|\s*C5\s*\|/.test(line));
    expect(rows, "one THREAT-MODEL row C5").toHaveLength(1);
    const c5 = rows[0] as string;
    expect(c5, `row C5 names ${CODEX}`).toContain(CODEX);
    expect(/TOML/.test(c5), "row C5 names TOML").toBe(true);
    expect(/hand-written/i.test(c5), "row C5 names a hand-written reader").toBe(true);
    expect(/linear/i.test(c5), "row C5 says the reader is linear in the file").toBe(true);
    expect(/unreadable/i.test(c5) && /\berror\b/i.test(c5), "row C5 says an unreadable file is an error").toBe(true);
    expect(
      /counted against the repository|counts against the repository/i.test(c5),
      "the error counts against the repository",
    ).toBe(true);
    expect(
      /nothing but (the )?server names|only (the )?server names|server names only|only the server'?s? name/i.test(c5),
      "row C5 says nothing but server names is read",
    ).toBe(true);

    const changelog = read("CHANGELOG.md").split("\n");
    const unreleased = changelog.indexOf("## [Unreleased]");
    expect(unreleased, "CHANGELOG.md has an Unreleased section").not.toBe(-1);
    const next = changelog.findIndex((line, i) => i > unreleased && line.startsWith("## "));
    const part = changelog.slice(unreleased + 1, next === -1 ? undefined : next);
    const bullets: { heading: string; text: string }[] = [];
    let heading = "";
    for (const line of part) {
      if (line.startsWith("### ")) heading = line;
      else if (line.startsWith("- ")) bullets.push({ heading, text: line });
      else if (line.trim() !== "" && bullets.length > 0) {
        const last = bullets[bullets.length - 1] as { heading: string; text: string };
        last.text += ` ${line.trim()}`;
      }
    }
    const named = bullets.filter((b) => b.text.includes(CODEX) && /\bP04\b/.test(b.text) && /\bP05\b/.test(b.text));
    expect(named, `one Unreleased bullet names ${CODEX}, P04 and P05`).toHaveLength(1);
    expect(["### Added", "### Changed", "### Fixed", "### Security"], "under an existing heading").toContain(
      named[0]?.heading,
    );
  });
});
