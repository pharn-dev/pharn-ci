import { parseTomlDocument, type TomlOrigin, type TomlValue } from "../../dependencies/toml.js";

/** One server of `.codex/config.toml`: its name, the line it is first named on, and whether its value is a table. */
export interface CodexServerRead {
  name: string;
  line: number;
  isTable: boolean;
}

/** `ok: false`: the file cannot be decided; a reader of it fails closed. `wrongType` holds the lines of non-table servers. */
export type CodexMcpRead = { ok: true; servers: CodexServerRead[]; wrongType: number[] } | { ok: false };

const MCP_TABLE = "mcp_servers";

// The bare scalars TOML allows: booleans, decimal, hex, octal and binary integers, floats (with inf and nan), and
// offset or local date-times, dates and times. The shared reader keeps any other bare token as `other`, so this reader
// checks each one itself and refuses the file on a token TOML would not read (`command = tru`). Seconds are optional in
// a time (TOML 1.1), so a file Codex reads is never refused for that. A date or time must also be a real one: a month
// 01-12, a day within that month (Gregorian leap years), an hour 00-23, a minute 00-59, a second 00-60 (TOML allows a
// leap second) and an offset of at most 23:59.
const DIGITS = "[0-9](?:_?[0-9])*";
const BARE_SCALARS: readonly RegExp[] = [
  /^(?:true|false)$/,
  new RegExp(`^[+-]?(?:0|[1-9](?:_?[0-9])*)(?:\\.${DIGITS})?(?:[eE][+-]?${DIGITS})?$`),
  /^[+-]?(?:inf|nan)$/,
  /^0x[0-9A-Fa-f](?:_?[0-9A-Fa-f])*$/,
  /^0o[0-7](?:_?[0-7])*$/,
  /^0b[01](?:_?[01])*$/,
];
// Groups: year, month, day, then hour, minute, second, offset hour, offset minute (each absent when not written).
const DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})(?:[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:[Zz]|[+-](\d{2}):(\d{2}))?)?$/;
// Groups: hour, minute, second.
const LOCAL_TIME = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/;

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeapYear = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/** Whether a clock reading is real: hour 00-23, minute 00-59, and a second (when written) 00-60. */
function isClock(hour: string, minute: string, second: string | undefined): boolean {
  return Number(hour) <= 23 && Number(minute) <= 59 && (second === undefined || Number(second) <= 60);
}

function isDateOrTime(raw: string): boolean {
  const time = LOCAL_TIME.exec(raw);
  if (time !== null) return isClock(time[1] as string, time[2] as string, time[3]);
  const stamp = DATE_TIME.exec(raw);
  if (stamp === null) return false;
  const [, year, month, day, hour, minute, second, offsetHour, offsetMinute] = stamp;
  const m = Number(month);
  if (m < 1 || m > 12) return false;
  const days = m === 2 && isLeapYear(Number(year)) ? 29 : (DAYS_IN_MONTH[m - 1] as number);
  const d = Number(day);
  if (d < 1 || d > days) return false;
  if (hour !== undefined && !isClock(hour, minute as string, second)) return false;
  return offsetHour === undefined || (Number(offsetHour) <= 23 && Number(offsetMinute) <= 59);
}

const isBareScalar = (raw: string) => BARE_SCALARS.some((pattern) => pattern.test(raw)) || isDateOrTime(raw);

const isBare = (c: string) =>
  (c >= "A" && c <= "Z") || (c >= "a" && c <= "z") || (c >= "0" && c <= "9") || c === "_" || c === "-";

/**
 * Whether a line, read alone, would name the `mcp_servers` table: a header (`[mcp_servers…`, `[[mcp_servers…`) or a key
 * (`mcp_servers.x = …`, `mcp_servers = …`) whose first key segment, as TOML would decode it, is `mcp_servers`. One
 * forward scan of the line.
 */
function namesMcpTable(line: string): boolean {
  let i = 0;
  const skip = () => {
    while (line[i] === " " || line[i] === "\t") i++;
  };
  skip();
  let header = false;
  if (line[i] === "[") {
    header = true;
    i++;
    if (line[i] === "[") i++;
    skip();
  }
  let segment: string;
  const first = line[i];
  if (first === "'") {
    const close = line.indexOf("'", i + 1);
    if (close === -1) return false;
    segment = line.slice(i + 1, close);
    i = close + 1;
  } else if (first === '"') {
    let close = -1;
    for (let at = i + 1; at < line.length; ) {
      const ch = line[at];
      if (ch === "\\") at += 2;
      else if (ch === '"') {
        close = at;
        break;
      } else at++;
    }
    if (close === -1) return false;
    const quoted = line.slice(i, close + 1);
    if (quoted.includes("\\")) {
      // Decode it as TOML would, with the reader's own escape rules; a segment TOML cannot read as a key is no key.
      const entry = parseTomlDocument(`k = ${quoted}\n`)?.root.entries.get("k");
      if (entry === undefined || entry.type !== "string") return false;
      segment = entry.value;
    } else segment = line.slice(i + 1, close);
    i = close + 1;
  } else {
    const start = i;
    while (i < line.length && isBare(line[i] as string)) i++;
    if (i === start) return false;
    segment = line.slice(start, i);
  }
  skip();
  if (segment !== MCP_TABLE) return false;
  const next = line[i];
  return next === "." || (header ? next === "]" : next === "=");
}

/**
 * The names of the MCP servers a `.codex/config.toml` sets, and where each is first named. Only names are read, never a
 * server's `command`, `args`, `url`, `env` or `enabled` value, so a server with `enabled = false` is still a server.
 *
 * A server is named by `[mcp_servers.<key>]`, `[mcp_servers.<key>.<sub>]`, under `[mcp_servers]` an inline table
 * `<key> = { … }` or a dotted key `<key>.<field> = …`, or at the root `mcp_servers.<key>.<field> = …`; `<key>` is bare or
 * basic or literal quoted, a basic string's escapes decoded. The file is unreadable (`ok: false`) when it is not valid
 * TOML (a bare value that is no TOML boolean, number or date-time included), when `mcp_servers` is not a table a header, dotted key or implicit header path made (an array of tables, a root
 * inline table, a scalar), or when a multi-line string holds a line that would name an `mcp_servers` header or key
 * (decided on the raw lines by the first key segment as TOML decodes it).
 */
export function codexMcpServersOf(text: string): CodexMcpRead {
  const origins = new Map<TomlValue, TomlOrigin>();
  const document = parseTomlDocument(text, origins);
  if (document === null) return { ok: false };

  // The reader's own offsets are in the text without its byte order mark.
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (const [value, origin] of origins) {
    if (origin.kind !== "value") continue;
    if (value.type === "other") {
      if (!isBareScalar(src.slice(origin.start, origin.end).trim())) return { ok: false };
      continue;
    }
    if (value.type !== "string") continue;
    const raw = src.slice(origin.start, origin.end);
    if (!raw.startsWith('"""') && !raw.startsWith("'''")) continue;
    for (const line of raw.slice(3, -3).split("\n")) {
      if (namesMcpTable(line.endsWith("\r") ? line.slice(0, -1) : line)) return { ok: false };
    }
  }

  const table = document.root.entries.get(MCP_TABLE);
  if (table === undefined) return { ok: true, servers: [], wrongType: [] };
  if (table.type !== "table" || origins.get(table)?.kind === "value") return { ok: false };

  const firstHeader = new Map<string, number>();
  for (const header of document.tables) {
    const key = header.path[1];
    if (header.path.length < 2 || header.path[0] !== MCP_TABLE || key === undefined) continue;
    const seen = firstHeader.get(key);
    if (seen === undefined || header.line < seen) firstHeader.set(key, header.line);
  }

  const servers: CodexServerRead[] = [];
  const wrongType: number[] = [];
  for (const [name, value] of table.entries) {
    const line = Math.min(value.line, firstHeader.get(name) ?? Number.POSITIVE_INFINITY);
    const isTable = value.type === "table";
    servers.push({ name, line, isTable });
    if (!isTable) wrongType.push(line);
  }
  return { ok: true, servers, wrongType };
}
