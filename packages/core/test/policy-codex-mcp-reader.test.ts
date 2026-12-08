import { describe, expect, it } from "vitest";
import { codexMcpServersOf } from "../src/policy/settings/codexMcp.js";
import { isPolicyCodexMcpPath, isPolicyMcpPath } from "../src/policy/settings/paths.js";
import { measureGrowth } from "./growth.js";

// policy-codex-mcp (N6.5, CORE-585): unit cases of the `.codex/config.toml` reader and its path predicate. A TOML escape's
// backslash is built at run time (BS), and each escape-spelled input is asserted to hold it.

const BS = String.fromCharCode(92);
/** `"mcp_servers"` with its `s` written as a Unicode escape (a backslash, u, 0073). */
const ESCAPED = ['"mcp_', BS, 'u0073ervers"'].join("");

/** The names and first lines of a readable file; throws when the file is refused. */
function names(text: string): [string, number][] {
  const read = codexMcpServersOf(text);
  if (!read.ok) throw new Error("refused");
  return read.servers.map((s) => [s.name, s.line]);
}
const lines = (...l: string[]) => `${l.join("\n")}\n`;
const refused = (text: string) => codexMcpServersOf(text).ok === false;

describe("isPolicyCodexMcpPath", () => {
  it("holds .codex/config.toml at the root and nested, and rejects look-alikes", () => {
    expect(isPolicyCodexMcpPath(".codex/config.toml")).toBe(true);
    expect(isPolicyCodexMcpPath("pkg/a/.codex/config.toml")).toBe(true);
    for (const path of ["codex/config.toml", ".codex/config.toml.bak", "x.codex/config.toml"]) {
      expect(isPolicyCodexMcpPath(path), path).toBe(false);
    }
  });

  it("is not an MCP JSON path (P13 would class it)", () => {
    expect(isPolicyMcpPath(".codex/config.toml")).toBe(false);
  });
});

describe("codexMcpServersOf: what names a server", () => {
  it("reads headers, sub-tables, inline tables, dotted keys and root dotted keys, with the first line", () => {
    const text = lines(
      "[mcp_servers.a]", // 1
      'command = "x"',
      "[mcp_servers.b.env]", // 3
      'MODE = "plain"',
      "[mcp_servers]", // 5
      'c = { command = "x" }',
      'd.command = "x"',
      "[mcp_servers.'e f']", // 8
      '[mcp_servers."g"]', // 9
    );
    expect(names(text)).toEqual([
      ["a", 1],
      ["b", 3],
      ["c", 6],
      ["d", 7],
      ["e f", 8],
      ["g", 9],
    ]);
    expect(names(lines('model = "o3"', 'mcp_servers.r.command = "x"'))).toEqual([["r", 2]]);
  });

  it("takes the first line when a sub-table header comes before the server's own header (D5)", () => {
    expect(names(lines("[mcp_servers.x.env]", 'A = "1"', "[mcp_servers.x]", 'command = "y"'))).toEqual([["x", 1]]);
  });

  it("decodes an escape in a quoted key", () => {
    const text = lines(`[mcp_servers."esc${BS}u0061ped"]`);
    expect(text.includes(BS)).toBe(true);
    expect(text).not.toContain('"escaped"');
    expect(names(text)).toEqual([["escaped", 1]]);
  });

  it("reads the plain quoted and spaced spellings of the table (D2)", () => {
    expect(names(lines('["mcp_servers".evil]'))).toEqual([["evil", 1]]);
    expect(names(lines("[ mcp_servers . evil ]"))).toEqual([["evil", 1]]);
    expect(names(lines('"mcp_servers".evil.command = "x"'))).toEqual([["evil", 1]]);
    expect(names(lines('mcp_servers.evil = { command = "x" }'))).toEqual([["evil", 1]]);
  });

  it("still names a server whose enabled is false (D6)", () => {
    expect(names(lines("[mcp_servers.evil]", 'command = "run"', "enabled = false"))).toEqual([["evil", 1]]);
  });

  it("names a non-table server and reports its line as wrong-typed (D4)", () => {
    const read = codexMcpServersOf(lines("[mcp_servers]", 'bad = "x"', "[[mcp_servers.arr]]", 'a = "1"'));
    expect(read.ok && read.servers.map((s) => [s.name, s.isTable])).toEqual([
      ["bad", false],
      ["arr", false],
    ]);
    expect(read.ok && read.wrongType).toEqual([2, 3]);
  });

  it("names nothing for look-alike keys and files without mcp_servers", () => {
    expect(names(lines("[mcp_servers_extra.evil]", 'mcp_servers_note = "evil"', 'model = "o3"'))).toEqual([]);
    expect(names("")).toEqual([]);
  });
});

describe("codexMcpServersOf: refusals", () => {
  it("refuses an array of tables, a root inline table, a root scalar, invalid TOML and a duplicate key", () => {
    expect(refused(lines("[[mcp_servers]]", 'a = "1"'))).toBe(true);
    expect(refused(lines('mcp_servers = { evil = { command = "x" } }'))).toBe(true);
    expect(refused(lines('mcp_servers = "x"'))).toBe(true);
    expect(refused(lines('a = "unterminated'))).toBe(true);
    expect(refused(lines("[mcp_servers.a]", "[mcp_servers.a]"))).toBe(true);
    expect(refused(lines("a = 1", "a = 2"))).toBe(true);
  });

  it("refuses a bare value TOML would not read, anywhere in the file, and still reads every TOML scalar", () => {
    for (const bad of ["tru", "True", "yes", "1.", "01", "0x", "1__0", "2026-12-8", "12:3", "1 2", "-inf.0"]) {
      expect(refused(lines("[mcp_servers.ok]", `command = ${bad}`)), bad).toBe(true);
      expect(refused(lines("[mcp_servers.ok]", `args = [1, ${bad}]`)), bad).toBe(true);
      expect(refused(lines(`timeout = ${bad}`, "[mcp_servers.ok]")), bad).toBe(true);
    }
    const good = ["true", "false", "0", "-17", "+1_000", "0xDEAD_beef", "0o755", "0b1101", "3.14", "-0.01", "5e+22"];
    good.push("6.626e-34", "1_000.5", "inf", "+inf", "-nan", "1979-05-27", "07:32:00", "07:32", "00:32:00.999999");
    good.push(
      "1979-05-27T07:32:00Z",
      "1979-05-27 07:32:00-07:00",
      "1979-05-27t00:32:00.999999+01:00",
      "1979-05-27T07:32",
    );
    for (const ok of good) {
      expect(names(lines("[mcp_servers.ok]", `startup_timeout_sec = ${ok}  # note`, `v = [${ok}, ${ok}]`)), ok).toEqual(
        [["ok", 1]],
      );
    }
  });

  it("refuses a date or time that is not a real one, and reads leap days, leap seconds and seconds-optional forms", () => {
    const impossible = [
      "2026-02-30",
      "2025-02-29",
      "1900-02-29",
      "2026-13-01",
      "2026-00-10",
      "2026-04-31",
      "2026-01-00",
    ];
    impossible.push("99:99:99", "24:00:00", "23:60", "23:59:61", "2026-01-01T10:00:00+25:00", "2026-01-01T10:00-07:60");
    impossible.push("2026-01-01T24:00Z", "2026-02-30T10:00:00Z");
    for (const bad of impossible) {
      expect(refused(lines("[mcp_servers.ok]", `stamp = ${bad}`)), bad).toBe(true);
    }
    const real = ["2024-02-29", "2000-02-29", "23:59:60", "2026-01-01T10:00Z", "2026-12-31T23:59:60.5-23:59", "00:00"];
    for (const ok of real) {
      expect(names(lines("[mcp_servers.ok]", `stamp = ${ok}`)), ok).toEqual([["ok", 1]]);
    }
  });

  it("refuses nesting past 32", () => {
    expect(refused(lines(`a = ${"[".repeat(40)}${"]".repeat(40)}`))).toBe(true);
  });

  it("refuses a multi-line string holding an mcp_servers header or key line, in either string kind", () => {
    for (const q of ['"""', "'''"]) {
      expect(refused(lines("[mcp_servers.ok]", `n = ${q}`, "[mcp_servers.evil]", q)), q).toBe(true);
      expect(refused(lines("[mcp_servers.ok]", `n = ${q}`, 'mcp_servers.evil.command = "x"', q)), q).toBe(true);
      expect(refused(lines("[mcp_servers.ok]", `n = ${q}`, "['mcp_servers'.evil]", q)), q).toBe(true);
      expect(refused(lines("[mcp_servers.ok]", `n = ${q}`, '"mcp_servers".evil = 1', q)), q).toBe(true);
      expect(names(lines("[mcp_servers.ok]", `n = ${q}`, "['mcp_servers", "'mcp_servers_x'.evil = 1", q))).toEqual([
        ["ok", 1],
      ]);
    }
  });

  it("decodes the first key segment of such a line: the escaped mcp_servers is refused in both kinds", () => {
    const header = `[${ESCAPED}.evil]`;
    const key = `${ESCAPED}.evil = 1`;
    for (const text of [header, key]) {
      expect(text.includes(BS)).toBe(true);
      expect(text).not.toContain('"mcp_servers"');
    }
    for (const q of ['"""', "'''"]) {
      for (const inner of [header, key]) {
        expect(refused(lines("[mcp_servers.ok]", `n = ${q}`, inner, q)), `${q} ${inner}`).toBe(true);
      }
    }
  });

  it("reads an invalid escape inside a literal string, and refuses the whole file inside a basic string", () => {
    const line = `"mcp_${BS}qservers".evil = 1`;
    expect(line.includes(BS)).toBe(true);
    const literal = codexMcpServersOf(lines("[mcp_servers.ok]", "n = '''", line, "'''"));
    expect(literal.ok && literal.servers.map((s) => s.name)).toEqual(["ok"]);
    expect(refused(lines("[mcp_servers.ok]", 'n = """', line, '"""'))).toBe(true);
  });

  it("reads other multi-line strings and look-alike lines as strings", () => {
    const extra = `["mcp_${BS}u0073ervers_extra".x]`;
    expect(extra.includes(BS)).toBe(true);
    const text = lines(
      "[mcp_servers.ok]",
      "a = '''",
      extra,
      "[other.table]",
      'key = "value"',
      "[mcp_servers_extra.x]",
      'mcp_servers_note = "evil"',
      "'''",
      'b = """',
      "[other.table]",
      '"""',
    );
    expect(names(text)).toEqual([["ok", 1]]);
  });
});

describe("codexMcpServersOf: growth", () => {
  it("decodes the first segment of many escape-spelled key lines in linear time", { timeout: 120_000 }, async () => {
    const key = ['"k', BS, 'u0061y"'].join("");
    const text = (n: number) => `${["a = '''", ...Array.from({ length: n }, () => `${key} = 1`), "'''"].join("\n")}\n`;
    const small = text(5000);
    const large = text(20_000);
    expect(small.includes(BS)).toBe(true);
    expect(codexMcpServersOf(small).ok).toBe(true);
    const grown = await measureGrowth(
      () => codexMcpServersOf(small),
      () => codexMcpServersOf(large),
    );
    expect(grown.ratio, grown.detail).toBeLessThan(8);
  });
});
