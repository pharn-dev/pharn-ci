/**
 * Python's whitespace, the one set the coverage.py readers use. configparser and coverage.py strip, indent-measure and
 * split with `str.strip()`, `str.isspace()` and `re` `\s`, which cover the same 29 code points (probed with Python
 * 3.13.2): U+0009 to U+000D, U+001C to U+001F, U+0020, U+0085, U+00A0, U+1680, U+2000 to U+200A, U+2028, U+2029,
 * U+202F, U+205F and U+3000. JavaScript's `trim()` and `\s` differ in exactly four code points, U+001C to U+001F and
 * U+0085 (Python only), and U+FEFF (JavaScript only), so none of them is used here: a line such as
 * `omit<U+001F> = src/billing/*` must read as coverage.py reads it. Every code point in the set is in the BMP, so a
 * code-unit index is Python's code-point index. Each helper is one linear scan.
 */
const PY_SPACE: ReadonlySet<number> = new Set([
  0x0009, 0x000a, 0x000b, 0x000c, 0x000d, 0x001c, 0x001d, 0x001e, 0x001f, 0x0020, 0x0085, 0x00a0, 0x1680, 0x2000,
  0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f,
  0x3000,
]);

/** Whether a UTF-16 code unit is Python whitespace. */
export function isPySpace(unit: number): boolean {
  return PY_SPACE.has(unit);
}

/** The index of the first code unit that is not Python whitespace, or the length when there is none. */
function firstNonSpace(text: string): number {
  let i = 0;
  while (i < text.length && isPySpace(text.charCodeAt(i))) i++;
  return i;
}

/** The index one past the last code unit that is not Python whitespace, or 0 when there is none. */
function endOfText(text: string): number {
  let end = text.length;
  while (end > 0 && isPySpace(text.charCodeAt(end - 1))) end--;
  return end;
}

/** Python's `str.strip()`. */
export function pyStrip(text: string): string {
  const end = endOfText(text);
  const start = firstNonSpace(text);
  return start >= end ? "" : text.slice(start, end);
}

/** Python's `str.rstrip()`. */
export function pyRstrip(text: string): string {
  return text.slice(0, endOfText(text));
}

/** The indentation of a line as configparser measures it: the index of its first non-space, 0 for an all-space line. */
export function pyIndent(line: string): number {
  const at = firstNonSpace(line);
  return at === line.length ? 0 : at;
}
