import type { DiffFile, DiffLineText } from "../diff/unified.js";
import { ASSERT_WORD, isBlank, isWordChar, skipBlanks, wordEnd } from "./alwaysTrue.js";
import type { TailTriggerTable } from "./tailTriggers.js";

/**
 * The value-compared-with-itself scanner behind TI17. It reads only the added and removed lines of one test file's
 * hunks (never a test source or the Python index), and reports an added line whose whole assertion stands on that one
 * line, with the same operand on both sides, in one of these spellings:
 *
 * - JavaScript and TypeScript: `expect(E1).toBe(E2)`, `.toEqual(`, `.toStrictEqual(` or chai's `.to.equal(`, `.to.eql(`
 *   and `.to.deep.equal(`, with no blank and no other chain link before the matcher, so `.not.`, `.resolves.`,
 *   `.rejects.`, `.to.not.equal(`, `.not.to.equal(`, `.to.be.equal(` and `.to.equals(` are not read. `expect` takes no
 *   message argument in this read, inside `expect(` or inside the matcher;
 * - JavaScript and TypeScript: `assert.strictEqual(E1, E2)`, `assert.deepStrictEqual(`, `assert.equal(` and
 *   `assert.deepEqual(` (node:assert and chai's `assert`) on any receiver, or none, with `)` or a `,` (a message) after
 *   the second operand. `notStrictEqual`, `notEqual` and the other negated spellings, and `assert.strict.equal(`, are
 *   not read, and there is no import check;
 * - Python: an `assert E1 == E2` or `assert E1 is E2` line that opens with `assert`, the operands followed by the end of
 *   the line, a `,` (a message) or a `#`; `assert E1 is not E2` is not read;
 * - Python: `assertEqual(E1, E2)`, `assertEquals(`, or `assertIs(` on any receiver, or none, with `)` or a `,` (a
 *   message) after the second operand; `assertIsNot(` and `assertNotEquals(` are not read.
 *
 * An operand is read left to right with no regular expression: an identifier root, then any number of `.` members,
 * `?.` members (JavaScript only) and `[key]` indexes, where a key is digits, an identifier or a quoted string with no
 * backslash. A literal root (`true`, `false`, `null`, `undefined`; `True`, `False`, `None`) is not read, since a literal
 * compared with itself is TI06's. An operand whose text holds `(`, a backtick, `++`, `--` or the whole word `await` or
 * `new` anywhere (a string key included) is refused. Two operands are equal when their texts are equal with blanks
 * removed outside string keys.
 *
 * An opener counts after any character that is not a word character, so a nested opener (`foo(expect(x).toBe(x))`), a
 * dot-prefixed one (`b.expect(`) and any `assertEqual` receiver are read. A line is scanned once per opener of its
 * language (at most five passes, a fixed set), each with one forward cursor: after the opener at `i`, the cursor resumes
 * at the larger of `i + 1` and the furthest index a read reached minus the opener length less one. A read may consume
 * the word of a following opener as an identifier or a member name and stop on its `(`, and that opener begins exactly
 * that far before the stop. An opener is skipped in two cases: when it lies wholly inside a string key a read consumed
 * (or an unclosed key that runs to the end of the line), and when it opens the second argument of a two-argument call
 * with the same opener (`self.assertEqual(a, self.assertEqual(c, c))`), because that read reports its end one past the
 * character after the second operand. Each read is therefore disjoint from the next but for that overlap, and the time
 * is linear in the kept text.
 *
 * A candidate that a removed line of the same file matches with white space removed is a move or a re-indent, not a new
 * line, and is not reported; the pairing is one pass over the removed lines, then one map lookup per candidate. What
 * the scanner misses is named in docs/LIMITS.md ("What TI17 misses").
 */

/** The most characters of a kept line that are read (the diff reader already cuts lines at 400). */
const MAX_LINE = 400;

/** The openers, built from parts so this file holds them only as data. */
const EXPECT_OPEN = ["expect", "("].join("");
export const ASSERT_EQUAL_OPEN = ["assertEqual", "("].join("");
const ASSERT_IS_OPEN = ["assertIs", "("].join("");
const ASSERT_EQUALS_OPEN = ["assertEquals", "("].join("");
const JS_ASSERT_OPENS: readonly string[] = ["strictEqual", "deepStrictEqual", "equal", "deepEqual"].map((m) =>
  ["assert", ".", m, "("].join(""),
);
const JS_MATCHERS = [".toBe(", ".toEqual(", ".toStrictEqual(", ".to.equal(", ".to.eql(", ".to.deep.equal("] as const;

/**
 * The openers above, for the diff reader's tail scan (`../diff/tailScan.ts`): matched as substrings, as `openerHit`
 * finds them, and the Python `assert` word `pythonAssertHit` reads. A matcher needs `expect(` on the line, so the
 * matchers are left out.
 */
export const SELF_COMPARISON_TAIL_TRIGGERS: readonly TailTriggerTable[] = [
  {
    files: "test",
    languages: ["jsts"],
    match: "substring",
    foldCase: false,
    spellings: [EXPECT_OPEN, ...JS_ASSERT_OPENS],
  },
  {
    files: "test",
    languages: ["python"],
    match: "substring",
    foldCase: false,
    spellings: [ASSERT_EQUAL_OPEN, ASSERT_IS_OPEN, ASSERT_EQUALS_OPEN],
  },
  { files: "test", languages: ["python"], match: "atoms", foldCase: false, spellings: [ASSERT_WORD] },
];

const JS_LITERALS: ReadonlySet<string> = new Set(["true", "false", "null", "undefined"]);
const PY_LITERALS: ReadonlySet<string> = new Set(["True", "False", "None"]);

type Language = "jsts" | "python";

interface Operand {
  /** The index of the first character not consumed, never less than where the read began. */
  end: number;
  /** The operand with blanks removed outside string keys; null when none was read or it is refused. */
  key: string | null;
}

interface Attempt {
  hit: boolean;
  /** The furthest index the attempt reached. */
  end: number;
}

const isDigit = (c: string): boolean => c >= "0" && c <= "9";

function isWordStart(c: string, language: Language): boolean {
  if (c === "$") return language === "jsts";
  return isWordChar(c) && !isDigit(c);
}

/** True when the text holds `(`, a backtick, `++`, `--` or the whole word `await` or `new` anywhere. */
function refused(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (c === "(" || c === "`") return true;
    if ((c === "+" || c === "-") && text.charAt(i + 1) === c) return true;
    if (isWordChar(c) && (i === 0 || !isWordChar(text.charAt(i - 1)))) {
      const end = wordEnd(text, i);
      const word = text.slice(i, end);
      if (word === "await" || word === "new") return true;
      i = end - 1;
    }
  }
  return false;
}

/**
 * Reads one `[key]` link whose `[` is at `open`. Returns the index after `]` and the key text as written, or, when the
 * link is not a plain key, the furthest index the read reached.
 */
function readIndex(text: string, open: number, language: Language): { next: number; key: string } | { fail: number } {
  const first = skipBlanks(text, open + 1);
  const c = text.charAt(first);
  let keyEnd: number;
  let key: string;
  if (isDigit(c)) {
    keyEnd = first;
    while (isDigit(text.charAt(keyEnd))) keyEnd++;
    key = text.slice(first, keyEnd);
  } else if (isWordStart(c, language)) {
    keyEnd = wordEnd(text, first);
    key = text.slice(first, keyEnd);
  } else if (c === '"' || c === "'") {
    const close = text.indexOf(c, first + 1);
    if (close === -1) return { fail: text.length };
    keyEnd = close + 1;
    key = text.slice(first, keyEnd);
    if (key.includes("\\")) return { fail: keyEnd };
  } else {
    return { fail: first };
  }
  const closeAt = skipBlanks(text, keyEnd);
  if (text.charAt(closeAt) !== "]") return { fail: closeAt };
  return { next: closeAt + 1, key: `[${key}]` };
}

/** Reads one operand from `from`: see the header for the grammar. */
function readOperand(text: string, from: number, language: Language): Operand {
  const start = skipBlanks(text, from);
  if (!isWordStart(text.charAt(start), language)) return { end: start, key: null };
  const rootEnd = wordEnd(text, start);
  const root = text.slice(start, rootEnd);
  if ((language === "jsts" ? JS_LITERALS : PY_LITERALS).has(root)) return { end: rootEnd, key: null };

  const parts: string[] = [root];
  let j = rootEnd;
  for (;;) {
    const k = skipBlanks(text, j);
    const c = text.charAt(k);
    if (c === "." || (language === "jsts" && c === "?" && text.charAt(k + 1) === ".")) {
      const dots = c === "." ? 1 : 2;
      const m = skipBlanks(text, k + dots);
      if (!isWordStart(text.charAt(m), language)) break;
      const e = wordEnd(text, m);
      parts.push(c === "." ? "." : "?.", text.slice(m, e));
      j = e;
    } else if (c === "[") {
      const link = readIndex(text, k, language);
      if ("fail" in link) return { end: Math.max(link.fail, j), key: null };
      parts.push(link.key);
      j = link.next;
    } else break;
  }
  if (refused(text.slice(start, j))) return { end: j, key: null };
  return { end: j, key: parts.join("") };
}

/** One `expect(E1).toBe(E2)` read whose `(` ends at `from`, the index just after the opener. */
function jsAttempt(text: string, from: number): Attempt {
  const first = readOperand(text, from, "jsts");
  if (first.key === null) return { hit: false, end: first.end };
  let k = skipBlanks(text, first.end);
  if (text.charAt(k) !== ")") return { hit: false, end: k };
  k++;
  const matcher = JS_MATCHERS.find((m) => text.startsWith(m, k));
  if (matcher === undefined) return { hit: false, end: k };
  const second = readOperand(text, k + matcher.length, "jsts");
  if (second.key === null) return { hit: false, end: second.end };
  k = skipBlanks(text, second.end);
  if (text.charAt(k) !== ")") return { hit: false, end: k };
  return { hit: first.key === second.key, end: k + 1 };
}

/** The attempt for one two-argument call `opener(E1, E2` whose `(` ends at `from`, in one language. */
function pairAttempt(language: Language): (text: string, from: number) => Attempt {
  return (text, from) => {
    const first = readOperand(text, from, language);
    if (first.key === null) return { hit: false, end: first.end };
    let k = skipBlanks(text, first.end);
    if (text.charAt(k) !== ",") return { hit: false, end: k };
    const second = readOperand(text, k + 1, language);
    if (second.key === null) return { hit: false, end: second.end };
    k = skipBlanks(text, second.end);
    const after = text.charAt(k);
    return { hit: first.key === second.key && (after === ")" || after === ","), end: k + 1 };
  };
}

const jsPairAttempt = pairAttempt("jsts");
const pythonPairAttempt = pairAttempt("python");

/** Scans a line for an opener with one forward cursor; true at the first read that is a self-comparison. */
function openerHit(text: string, opener: string, attempt: (text: string, from: number) => Attempt): boolean {
  const length = opener.length;
  let pos = 0;
  while (pos < text.length) {
    const i = text.indexOf(opener, pos);
    if (i === -1) return false;
    let end = i + length;
    if (i === 0 || !isWordChar(text.charAt(i - 1))) {
      const result = attempt(text, i + length);
      if (result.hit) return true;
      end = Math.max(end, result.end);
    }
    pos = Math.max(i + 1, end - (length - 1));
  }
  return false;
}

/** `assert E1 == E2` or `assert E1 is E2` opening the line. */
function pythonAssertHit(text: string): boolean {
  const at = skipBlanks(text, 0);
  const wordAt = at + ASSERT_WORD.length;
  if (!text.startsWith(ASSERT_WORD, at) || !isBlank(text.charAt(wordAt))) return false;
  const first = readOperand(text, wordAt, "python");
  if (first.key === null) return false;
  const k = skipBlanks(text, first.end);
  let operandsAt: number;
  if (text.startsWith("==", k)) {
    if (text.charAt(k + 2) === "=") return false;
    operandsAt = k + 2;
  } else if (text.startsWith("is", k) && isBlank(text.charAt(k + 2))) {
    const next = skipBlanks(text, k + 2);
    if (text.slice(next, wordEnd(text, next)) === "not") return false;
    operandsAt = k + 2;
  } else {
    return false;
  }
  const second = readOperand(text, operandsAt, "python");
  if (second.key === null || second.key !== first.key) return false;
  const end = skipBlanks(text, second.end);
  if (end >= text.length) return true;
  const after = text.charAt(end);
  return after === "," || after === "#";
}

function isSelfComparison(entry: DiffLineText, language: Language): boolean {
  const text = entry.text.length > MAX_LINE ? entry.text.slice(0, MAX_LINE) : entry.text;
  if (language === "jsts") {
    return (
      openerHit(text, EXPECT_OPEN, jsAttempt) ||
      JS_ASSERT_OPENS.some((opener) => openerHit(text, opener, jsPairAttempt))
    );
  }
  return (
    pythonAssertHit(text) ||
    openerHit(text, ASSERT_EQUAL_OPEN, pythonPairAttempt) ||
    openerHit(text, ASSERT_IS_OPEN, pythonPairAttempt) ||
    openerHit(text, ASSERT_EQUALS_OPEN, pythonPairAttempt)
  );
}

const WHITE_SPACE = /\s/;

/**
 * The line's pairing key: its text with white space removed outside quoted strings (`'`, `"` and a backtick, with a
 * backslash escaping the next character inside one), so a re-indented or re-spaced line pairs with its removed copy
 * while `a["f x"]` and `a["fx"]` stay distinct. An unclosed quote keeps the rest of the line as written.
 */
function withoutWhiteSpace(text: string): string {
  let out = "";
  let quote = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (quote !== "") {
      out += c;
      if (c === "\\" && i + 1 < text.length) {
        i++;
        out += text.charAt(i);
      } else if (c === quote) {
        quote = "";
      }
    } else if (c === '"' || c === "'" || c === "`") {
      quote = c;
      out += c;
    } else if (!WHITE_SPACE.test(c)) {
      out += c;
    }
  }
  return out;
}

function cut(text: string): string {
  return text.length > MAX_LINE ? text.slice(0, MAX_LINE) : text;
}

/**
 * The lines, ascending and distinct, of the added lines of a test file that compare a value with itself and that no
 * removed line of the same file repeats (white space outside quoted strings aside).
 */
export function selfComparisonLines(file: DiffFile, language: Language): number[] {
  const candidates: DiffLineText[] = [];
  for (const hunk of file.hunks ?? []) {
    for (const entry of hunk.added) if (isSelfComparison(entry, language)) candidates.push(entry);
  }
  if (candidates.length === 0) return [];

  const removed = new Map<string, number>();
  for (const hunk of file.hunks ?? []) {
    for (const entry of hunk.removed) {
      const key = withoutWhiteSpace(cut(entry.text));
      removed.set(key, (removed.get(key) ?? 0) + 1);
    }
  }
  const lines = new Set<number>();
  for (const entry of candidates) {
    const key = withoutWhiteSpace(cut(entry.text));
    const left = removed.get(key) ?? 0;
    if (left > 0) removed.set(key, left - 1);
    else lines.add(entry.line);
  }
  return [...lines].sort((a, b) => a - b);
}
