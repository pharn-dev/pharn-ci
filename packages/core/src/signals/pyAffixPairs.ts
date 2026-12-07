import { MAX_TEST_BODY_CHARS } from "../testIndex/types.js";
import type { Labelled } from "./matcherStrength.js";

/**
 * The `endswith` and `startswith` pairs of a Python test, read from the Python index's normalized body (comments
 * removed, whitespace outside literals collapsed to single spaces, string literals kept verbatim).
 *
 * `assert S.endswith(A)` with `assert not S.endswith(AA)` pins one value: S ends with A and does not end with A written
 * twice. Labelled one by one they are `assert truthy` and `assert not`, both weak, so TI06 would read one exact
 * assertion turned into two loose ones. `withAffixPairs()` folds such a pair into one strong label instead.
 *
 * The list of what reads as a pair is closed and fails closed. A statement reads only when it is exactly
 * `assert [not ]<dotted name>.<endswith|startswith>(<plain string literal>)` followed by the end of the body, a `;` or
 * a word that is not `and`, `or`, `if`, `else`, `in`, `is`, `not` or `for`. A call or subscript as the subject, a
 * prefixed (`f`, `r`, `b`, `u`) or triple-quoted literal and an assertion message all refuse. Two statements pair when
 * they use the same method, subject text and quote character, the first literal is not empty and the second is the
 * first written twice (raw text, escapes not decoded). A body that may be cut (4000 characters or more) and one with an
 * unterminated literal give no pair. The scan is one linear pass.
 */

const isWordCode = (code: number): boolean =>
  (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code === 95;
const isIdentStart = (code: number): boolean =>
  (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code === 95;

type Method = "endswith" | "startswith";

interface Statement {
  method: Method;
  negated: boolean;
  subject: string;
  quote: string;
  content: string;
}

/** Words after a statement that continue the expression, so the statement is more than the bare call. */
const CONTINUING_WORDS: ReadonlySet<string> = new Set(["and", "or", "if", "else", "in", "is", "not", "for"]);

/** The index after the string literal that opens at `at` (a quote), or -1 when it is not terminated. */
function skipLiteral(body: string, at: number): number {
  const quote = body[at] as string;
  if (body[at + 1] === quote && body[at + 2] === quote) {
    const triple = quote.repeat(3);
    let i = at + 3;
    while (i < body.length) {
      if (body[i] === "\\") i += 2;
      else if (body.startsWith(triple, i)) return i + 3;
      else i++;
    }
    return -1;
  }
  let i = at + 1;
  while (i < body.length) {
    if (body[i] === "\\") i += 2;
    else if (body[i] === quote) return i + 1;
    else i++;
  }
  return -1;
}

/** Reads one statement whose `assert` word starts at `at`, or null when it is not in the closed list. */
function readStatement(body: string, at: number): Statement | null {
  let i = at + "assert ".length;
  let negated = false;
  if (body.startsWith("not ", i)) {
    negated = true;
    i += 4;
  }
  const segments: string[] = [];
  for (;;) {
    const start = i;
    if (i >= body.length || !isIdentStart(body.charCodeAt(i))) return null;
    while (i < body.length && isWordCode(body.charCodeAt(i))) i++;
    segments.push(body.slice(start, i));
    if (body[i] !== ".") break;
    i++;
  }
  if (segments.length < 2 || segments[0] === "not") return null;
  const method = segments[segments.length - 1];
  if (method !== "endswith" && method !== "startswith") return null;
  if (body[i] !== "(") return null;
  i++;
  const quote = body[i];
  if (quote !== "'" && quote !== '"') return null;
  if (body[i + 1] === quote && body[i + 2] === quote) return null;
  let j = i + 1;
  let closed = false;
  while (j < body.length) {
    if (body[j] === "\\") j += 2;
    else if (body[j] === quote) {
      closed = true;
      break;
    } else j++;
  }
  if (!closed || body[j + 1] !== ")") return null;
  const content = body.slice(i + 1, j);
  let k = j + 2;
  while (body[k] === " ") k++;
  if (k < body.length && body[k] !== ";") {
    if (!isIdentStart(body.charCodeAt(k))) return null;
    let end = k;
    while (end < body.length && isWordCode(body.charCodeAt(end))) end++;
    if (CONTINUING_WORDS.has(body.slice(k, end))) return null;
  }
  return { method, negated, subject: segments.slice(0, -1).join("."), quote, content };
}

/** Every statement of the closed list in `body`, in order, or null when a literal is not terminated. */
function readStatements(body: string): Statement[] | null {
  const found: Statement[] = [];
  let i = 0;
  while (i < body.length) {
    const char = body[i] as string;
    if (char === "'" || char === '"') {
      const end = skipLiteral(body, i);
      if (end === -1) return null;
      i = end;
    } else if (
      char === "a" &&
      body.startsWith("assert ", i) &&
      (i === 0 || !(isWordCode(body.charCodeAt(i - 1)) || body[i - 1] === "."))
    ) {
      const statement = readStatement(body, i);
      if (statement !== null) found.push(statement);
      i += "assert".length;
    } else {
      i++;
    }
  }
  return found;
}

/** How many pairs of `method` the statements hold: each negated statement takes the first unpaired positive one. */
function countPairs(statements: readonly Statement[], method: Method): number {
  const positives = statements.filter((s) => s.method === method && !s.negated);
  const taken = new Set<Statement>();
  let pairs = 0;
  for (const negated of statements) {
    if (negated.method !== method || !negated.negated) continue;
    const match = positives.find(
      (p) =>
        !taken.has(p) &&
        p.subject === negated.subject &&
        p.quote === negated.quote &&
        p.content !== "" &&
        negated.content === p.content + p.content,
    );
    if (match === undefined) continue;
    taken.add(match);
    pairs++;
  }
  return pairs;
}

/**
 * `labels` with each endswith and startswith pair of `body` folded in: one weak `assert truthy` and one weak
 * `assert not` are replaced by one strong `assert endswith pair` or `assert startswith pair`. When either weak label is
 * missing it stops and leaves the rest as they are. `body` is a Python test block's normalized body.
 */
export function withAffixPairs(labels: readonly Labelled[], body: string): Labelled[] {
  const result = [...labels];
  if (body.length >= MAX_TEST_BODY_CHARS) return result;
  const statements = readStatements(body);
  if (statements === null) return result;
  for (const method of ["endswith", "startswith"] as const) {
    for (let n = countPairs(statements, method); n > 0; n--) {
      const truthy = result.findIndex((l) => l.strength === "weak" && l.label === "assert truthy");
      const not = result.findIndex((l) => l.strength === "weak" && l.label === "assert not");
      if (truthy === -1 || not === -1) return result;
      result.splice(Math.max(truthy, not), 1);
      result.splice(Math.min(truthy, not), 1);
      result.push({ strength: "strong", label: `assert ${method} pair` });
    }
  }
  return result;
}
