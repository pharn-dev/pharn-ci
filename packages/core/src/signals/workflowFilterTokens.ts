// TI11's tokenizer for a workflow line it reads without the rest of the file: the fallback when a workflow copy could not
// be read in full. It never refuses a line and never throws, and it makes one pass over the line.

/** One token of a line: an optional `key:`, the unquoted value, and the delimiter that follows the token. */
export interface FallbackToken {
  /** The key before a colon that is followed by a space or the token's end, trimmed; null without one. */
  key: string | null;
  /** The unquoted, trimmed value after the key (or the whole token without one). */
  value: string;
  /** The delimiter that ends the token: `,`, `[`, `]`, `{` or `}`; null at the end of the line or a comment. */
  next: string | null;
}

const isWs = (ch: string | undefined) => ch === " " || ch === "\t";
const isDelimiter = (ch: string | undefined) => ch === "," || ch === "[" || ch === "]" || ch === "{" || ch === "}";

/**
 * Reads a quoted scalar that opens at `open`. Returns its decoded text and the index after the closing quote, or the
 * text read so far and the line's length when it does not close. `''` inside single quotes and a backslash-quote inside
 * double quotes are honoured; no other escape is decoded.
 */
function readQuoted(line: string, open: number): { text: string; end: number; closed: boolean } {
  const quote = line[open] as string;
  let text = "";
  let i = open + 1;
  while (i < line.length) {
    const ch = line[i] as string;
    if (quote === "'") {
      if (ch === "'") {
        if (line[i + 1] === "'") {
          text += "'";
          i += 2;
          continue;
        }
        return { text, end: i + 1, closed: true };
      }
    } else if (ch === "\\") {
      const next = line[i + 1];
      if (next === undefined) {
        i++;
        continue;
      }
      text += next === '"' ? '"' : ch + next;
      i += 2;
      continue;
    } else if (ch === '"') {
      return { text, end: i + 1, closed: true };
    }
    text += ch;
    i++;
  }
  return { text, end: line.length, closed: false };
}

/**
 * The tokens of one line. It drops one trailing carriage return, strips a comment (a `#` at the start of the content or
 * after a space or a tab, outside quotes) and splits on `,` `[` `]` `{` `}` outside quotes, never on spaces. A quote
 * opens only at a token's start, or at the start of a value after a split-off `key:`. Each token consumes a leading
 * `- ` and a leading `:`, then splits off an unquoted or quoted `key:`, trimmed of spaces and tabs before its colon;
 * the colon must be followed by a space or by the token's end.
 */
export function fallbackTokens(raw: string): FallbackToken[] {
  const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
  const n = line.length;
  const tokens: FallbackToken[] = [];
  let i = 0;
  for (;;) {
    while (isWs(line[i])) i++;
    for (;;) {
      if (line[i] === "-" && (i + 1 >= n || isWs(line[i + 1]))) i++;
      else if (line[i] === ":") i++;
      else break;
      while (isWs(line[i])) i++;
    }
    let key: string | null = null;
    let value = "";
    let next: string | null = null;
    let stop = false;
    const start = i;
    let valueStart = i;
    if (line[i] === "'" || line[i] === '"') {
      const quoted = readQuoted(line, i);
      let j = quoted.end;
      while (isWs(line[j])) j++;
      if (quoted.closed && line[j] === ":" && (j + 1 >= n || isWs(line[j + 1]) || isDelimiter(line[j + 1]))) {
        key = quoted.text;
        i = j + 1;
        while (isWs(line[i])) i++;
        valueStart = i;
      } else {
        value = quoted.text;
        i = quoted.end;
        valueStart = -1;
      }
    }
    if (valueStart === i && (line[i] === "'" || line[i] === '"') && key !== null) {
      const quoted = readQuoted(line, i);
      value = quoted.text;
      i = quoted.end;
      valueStart = -1;
    }
    // The rest of the token: up to a delimiter, a comment or the end of the line.
    let k = i;
    for (; k < n; k++) {
      const ch = line[k];
      if (isDelimiter(ch)) {
        next = ch as string;
        break;
      }
      if (ch === "#" && (k === 0 || isWs(line[k - 1]))) {
        stop = true;
        break;
      }
      if (
        key === null &&
        valueStart !== -1 &&
        ch === ":" &&
        k > start &&
        (k + 1 >= n || isWs(line[k + 1]) || isDelimiter(line[k + 1]))
      ) {
        key = line.slice(start, k).trim();
        valueStart = k + 1;
        while (isWs(line[valueStart])) valueStart++;
        if (line[valueStart] === "'" || line[valueStart] === '"') {
          const quoted = readQuoted(line, valueStart);
          value = quoted.text;
          valueStart = -1;
          k = quoted.end - 1;
        }
      }
    }
    if (valueStart !== -1) value = line.slice(Math.min(valueStart, k), k).trim();
    const empty = key === null && value === "";
    if (next !== null || !empty || tokens.length === 0) tokens.push({ key, value, next });
    if (next === null || stop) break;
    i = k + 1;
  }
  return tokens;
}
