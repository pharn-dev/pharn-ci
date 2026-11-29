import type { DiffFile } from "../diff/unified.js";

const isBlank = (c: string | undefined): boolean => c === " " || c === "\t";

/** An identifier character: an ASCII letter, digit, `_` or `$`, or any non-ASCII character (never matched as a boundary). */
function isIdentifierCode(code: number): boolean {
  return (
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95 ||
    code === 36 ||
    code > 127
  );
}

function skipBlanks(text: string, from: number): number {
  let at = from;
  while (at < text.length && isBlank(text[at])) at++;
  return at;
}

/** The end of the identifier that starts at `from`; `from` itself when none starts there. */
function identifierEnd(text: string, from: number): number {
  let at = from;
  while (at < text.length && isIdentifierCode(text.charCodeAt(at))) at++;
  return at;
}

/**
 * The binding a line makes of a name in `names`, as `<form>\u0000<name>`, or null. After leading white space the line
 * must start with one of two forms: `const`, `let` or `var`, at least one space or tab, then the name; or optionally
 * `async` and white space, then `function`, white space or a `*` (white space around it allowed), then the name. The
 * name is the whole identifier: the character right after it is the end of the line or an ASCII character that is not a
 * letter, a digit, `_` or `$` (a non-ASCII character counts as part of an identifier). So `const expected = 1`,
 * `let assertion` and `function testHelper()` never match `expect`, `assert`, `it` or `test`. A fixed series of prefix
 * tests read left to right; no backtracking pattern.
 */
function bindingKey(text: string, names: ReadonlySet<string>): string | null {
  let at = skipBlanks(text, 0);
  for (const keyword of ["const", "let", "var"]) {
    if (!text.startsWith(keyword, at) || !isBlank(text[at + keyword.length])) continue;
    const start = skipBlanks(text, at + keyword.length);
    const name = text.slice(start, identifierEnd(text, start));
    return names.has(name) ? `var\u0000${name}` : null;
  }
  if (text.startsWith("async", at) && isBlank(text[at + 5])) at = skipBlanks(text, at + 5);
  if (!text.startsWith("function", at)) return null;
  at += "function".length;
  const afterKeyword = at;
  at = skipBlanks(text, at);
  if (text[at] === "*") at = skipBlanks(text, at + 1);
  else if (at === afterKeyword) return null;
  const name = text.slice(at, identifierEnd(text, at));
  return names.has(name) ? `function\u0000${name}` : null;
}

/**
 * The added lines of a file that bind one of `names` (a runner name the test file uses) with `const`, `let`, `var` or
 * `function`, sorted by line. A removed line of the same file that binds the same name the same way accounts for one
 * added binding (a multiset, one for one): that is an edit or a move, not a new binding. Scope-blind: a binding in a
 * helper counts as much as one in a test. Reads only the kept added and removed lines.
 */
export function shadowBindingLines(file: DiffFile, names: ReadonlySet<string>): number[] {
  const hunks = file.hunks ?? [];
  const removed = new Map<string, number>();
  for (const hunk of hunks) {
    for (const entry of hunk.removed) {
      const key = bindingKey(entry.text, names);
      if (key !== null) removed.set(key, (removed.get(key) ?? 0) + 1);
    }
  }
  const lines: number[] = [];
  for (const hunk of hunks) {
    for (const entry of hunk.added) {
      const key = bindingKey(entry.text, names);
      if (key === null) continue;
      const room = removed.get(key) ?? 0;
      if (room > 0) removed.set(key, room - 1);
      else lines.push(entry.line);
    }
  }
  return lines.sort((a, b) => a - b);
}
