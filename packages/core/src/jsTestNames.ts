/**
 * The one JS/TS test-name grammar, shared by the one-line readers of TI03 and TI04 (`signals/testLines.ts`) and by the test
 * index's alias reader (`testIndex/constAliases.ts`), and copied nowhere: a name is ASCII letters, digits, `_` and `$`, the
 * first not a digit. It is a root module with no imports, so the test index can use it without depending on `signals`.
 */

export function isWordCode(code: number): boolean {
  return (
    (code >= 48 && code <= 57) || // 0-9
    (code >= 65 && code <= 90) || // A-Z
    (code >= 97 && code <= 122) || // a-z
    code === 95 || // _
    code === 36 // $
  );
}

/** The index just after the identifier that starts at `start` (equal to `start` when there is none). */
export function wordEnd(text: string, start: number): number {
  let i = start;
  while (i < text.length && isWordCode(text.charCodeAt(i))) i++;
  return i;
}

/** The head words the line reader reads as the start of a JS/TS test call. */
export const JS_HEADS: ReadonlySet<string> = new Set(["it", "test", "describe", "context", "specify"]);
export const JS_SKIP_HEADS: ReadonlySet<string> = new Set(["xit", "xtest", "xdescribe", "xcontext", "xspecify"]);
export const JS_ONLY_HEADS: ReadonlySet<string> = new Set(["fit", "fdescribe"]);

/** Whether the whole text is one name of the grammar: non-empty, every character a word character, the first not a digit. */
export function isJsName(text: string): boolean {
  if (text.length === 0 || wordEnd(text, 0) !== text.length) return false;
  const first = text.charCodeAt(0);
  return first < 48 || first > 57;
}

/** Whether the word is a head word of the line reader: a plain, an `x`-prefixed or a focusing one. */
export function isJsTestHead(word: string): boolean {
  return JS_HEADS.has(word) || JS_SKIP_HEADS.has(word) || JS_ONLY_HEADS.has(word);
}

export type JsToken = "skip" | "only" | "todo" | "fails" | "skipIf" | "runIf" | "none";

/** The `.word` modifiers that skip a JS/TS test (or run it only under a condition), as `jsMemberToken` reads them. */
export const JS_SKIP_WORDS: readonly JsToken[] = ["skip", "todo", "fails", "skipIf", "runIf"];
/** The `.word` modifier that focuses a JS/TS test, as `jsMemberToken` reads it (TI04 reads the token). */
export const JS_ONLY_WORD = "only";

/** What one `.word` member of a test call's chain does: `only`, one of the skip words, or `none`. */
export function jsMemberToken(word: string): JsToken {
  if (word === JS_ONLY_WORD) return JS_ONLY_WORD;
  const token = JS_SKIP_WORDS.find((skip) => skip === word);
  return token ?? "none";
}
