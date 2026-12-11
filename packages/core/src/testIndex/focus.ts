import ts from "typescript5";
import {
  isJsName,
  isJsTestHead,
  JS_ONLY_HEADS,
  JS_ONLY_WORD,
  JS_SKIP_HEADS,
  type JsToken,
  jsMemberToken,
} from "../jsTestNames.js";
import { type ConstAlias, isPlain } from "./constAliases.js";
import { collapseWhitespace, cutName } from "./text.js";

/**
 * How many characters of a focusing call's argument the name is read from, before the whitespace collapse and the cut to
 * 500 code units (`cutName`): four times the cut. The block index names a test from the whole argument's source, which
 * for nested focusing calls `fit(fit(...fit([...])...))` costs depth times the argument length (AC-16 of TI04's index
 * path). A bounded read keeps the work of each focusing call constant, so the time stays linear in the file. For an
 * argument of at most this many characters the name is the block index's name.
 */
export const MAX_FOCUS_NAME_SOURCE_CHARS = 2000;

/**
 * One focusing call the test index saw: `it.only(`, `describe.only(`, `test.describe.only(`, bare `fit(` and
 * `fdescribe(`, spelled literally or through a same-file top-level `const` alias. `kind` is `describe` for a suite and
 * `test` for everything else, `name` the call's own name (never the path of its suites), `line` the line where the call
 * starts. Only TI04 reads the list; it is never in a report.
 */
export interface TestFocus {
  kind: "test" | "describe";
  name: string;
  line: number;
}

/**
 * What TI04 reads to tell a moved or edited focus from a new one, kept beside each `TestFocus` (`walkTestFile`'s
 * `focusMoves`): `statement` is whether the outermost call of the callee chain stands as a statement of its own at the
 * top level, in a namespace or directly in a function body (or is a concise arrow body), never under a condition, a
 * loop, an operator or inside another expression. Only TI04 reads it.
 */
export interface FocusMove {
  statement: boolean;
}

/** A focusing call with what TI04 reads to tell a move: the records of `TouchedTests.jsFocus`. */
export interface FocusRecord extends TestFocus, FocusMove {}

/** The roots whose focus is a suite. */
const DESCRIBE_ROOTS: ReadonlySet<string> = new Set(["describe", "context", "fdescribe"]);

/** The name of the global object, which may stand before a test head with a dot between them. */
const GLOBAL_PREFIX = "globalThis";

/** An expression with its parentheses, non-null assertions and type assertions (`as`, `satisfies`, `<T>`) taken off. */
function unwrap(expression: ts.Expression): ts.Expression {
  let current = expression;
  for (;;) {
    if (
      ts.isParenthesizedExpression(current) ||
      ts.isNonNullExpression(current) ||
      ts.isAsExpression(current) ||
      ts.isSatisfiesExpression(current) ||
      ts.isTypeAssertionExpression(current)
    ) {
      current = current.expression;
    } else {
      return current;
    }
  }
}

/** The text of a literal element-access key written with no escape (`it["only"]`, `` it[`only`] ``), or null. */
function literalKey(argument: ts.Expression, sourceFile: ts.SourceFile): string | null {
  if (!ts.isStringLiteral(argument) && !ts.isNoSubstitutionTemplateLiteral(argument)) return null;
  const raw = sourceFile.text.slice(argument.getStart(sourceFile) + 1, argument.end - 1);
  return raw === argument.text ? argument.text : null;
}

/**
 * The root and the members of a callee chain (`it.only.each`), or null when the callee is any other shape. A member is a
 * `.name` access, with or without `?.`, or an element access whose key is a literal (`["only"]`, `` [`only`] ``); a
 * parenthesis, a non-null assertion or a type assertion around any link is looked through. A `GLOBAL_PREFIX` root before
 * a test head is dropped. Every word must be written with no escape.
 */
function calleeChain(
  callee: ts.Expression,
  sourceFile: ts.SourceFile,
): { root: string; members: string[]; prefixed: boolean } | null {
  const members: string[] = [];
  let current = unwrap(callee);
  for (;;) {
    if (ts.isPropertyAccessExpression(current)) {
      const member = current.name;
      if (!ts.isIdentifier(member) || !isJsName(member.text) || !isPlain(member, sourceFile)) return null;
      members.push(member.text);
    } else if (ts.isElementAccessExpression(current)) {
      const key = literalKey(current.argumentExpression, sourceFile);
      if (key === null || !isJsName(key)) return null;
      members.push(key);
    } else {
      break;
    }
    current = unwrap(current.expression);
  }
  if (!ts.isIdentifier(current) || !isJsName(current.text) || !isPlain(current, sourceFile)) return null;
  members.reverse();
  const head = members[0];
  if (current.text === GLOBAL_PREFIX && head !== undefined && isJsTestHead(head)) {
    return { root: head, members: members.slice(1), prefixed: true };
  }
  return { root: current.text, members, prefixed: false };
}

/**
 * Whether a call stands as a statement of its own where it always runs when its scope does (`FocusMove.statement`): an
 * expression statement at the top level, in a namespace body or directly in a function body, or a concise arrow body.
 */
function standsAlone(call: ts.Expression): boolean {
  const parent = call.parent;
  if (ts.isArrowFunction(parent)) return parent.body === call;
  if (!ts.isExpressionStatement(parent)) return false;
  const list = parent.parent;
  if (ts.isSourceFile(list) || ts.isModuleBlock(list)) return true;
  return ts.isBlock(list) && ts.isFunctionLike(list.parent);
}

/**
 * The name of a focusing call: the block index's name of its first argument (`nameFromArgument`), except that the
 * argument's source is read only up to `MAX_FOCUS_NAME_SOURCE_CHARS`.
 */
function focusName(argument: ts.Expression | undefined, each: boolean, sourceFile: ts.SourceFile): string {
  if (argument === undefined) return "";
  if ((ts.isStringLiteral(argument) || ts.isNoSubstitutionTemplateLiteral(argument)) && !each) {
    return cutName(argument.text);
  }
  const start = argument.getStart(sourceFile);
  const end = Math.min(argument.end, start + MAX_FOCUS_NAME_SOURCE_CHARS);
  let source = sourceFile.text.slice(start, end);
  if (
    ts.isStringLiteral(argument) ||
    ts.isNoSubstitutionTemplateLiteral(argument) ||
    ts.isTemplateExpression(argument)
  ) {
    source = source.slice(1, end === argument.end ? -1 : undefined);
  }
  return cutName(collapseWhitespace(source));
}

/**
 * Whether a call (or a `new` expression) is a focusing call, read on the syntax tree, and if so its kind and name; null
 * otherwise.
 *
 * The callee is a root identifier followed by `.name` accesses, `?.name` accesses or element accesses with a literal
 * key, with parentheses, non-null assertions and type assertions looked through, wherever the lines break: `it.only(`,
 * `it?.only(`, `it.only?.(`, `it["only"](`, `` it[`only`]( ``, `(it.only)(`, `it.only!(`, `(it as any).only(`. A
 * `GLOBAL_PREFIX` root before a test head is read through, and `new it.only(` counts as a call.
 * Callee shapes still not read, though each can run as a focus: an escaped word, a comma callee (`(0, it.only)(`), an
 * element access whose key is not a literal, another prefix (`global.`, `window.`, `self.`, `vi.`, `jest.`), a call or
 * tagged template inside the chain. The root is a line-reader head word, or a same-file top-level `const` alias
 * (`readConstAliases`), whose spelling is substituted as `blockCall` substitutes it. A `fit` or `fdescribe` root is a
 * focus whatever members follow; for any other root the first member that bears a token decides, and the call is a focus
 * only when that token is `only` (an `x` head never is).
 *
 * The name is that of the outermost call of the callee chain (`it.only.each(t)("n", fn)` is named after `"n"`), read
 * from at most `MAX_FOCUS_NAME_SOURCE_CHARS` characters of the argument. `statement` is the call's `FocusMove`, read
 * from the same outermost call. An alias is read under the binding count of
 * `readConstAliases`, made on each side's own text, which `docs/LIMITS.md` names as a source of false signals for TI04.
 * Every `ts.` value is read inside a function, never at module level: the Action loads TypeScript lazily.
 */
export function focusCall(
  call: ts.CallExpression | ts.NewExpression,
  sourceFile: ts.SourceFile,
  aliases?: ReadonlyMap<string, ConstAlias>,
): ({ kind: TestFocus["kind"]; name: string } & FocusMove) | null {
  const chain = calleeChain(call.expression, sourceFile);
  if (chain === null) return null;
  let root = chain.root;
  let members = chain.members;
  if (!isJsTestHead(root)) {
    if (chain.prefixed) return null;
    const alias = aliases?.get(root);
    if (alias === undefined) return null;
    root = alias.root;
    members = [...alias.members, ...members];
  }

  if (!JS_ONLY_HEADS.has(root)) {
    if (JS_SKIP_HEADS.has(root)) return null;
    let token: JsToken = "none";
    for (const member of members) {
      token = jsMemberToken(member);
      if (token !== "none") break;
    }
    if (token !== JS_ONLY_WORD) return null;
  }

  const kind = DESCRIBE_ROOTS.has(root) || (root === "test" && members[0] === "describe") ? "describe" : "test";
  const each = members.includes("each") || members.includes("for");

  let outer: ts.CallExpression | ts.NewExpression = call;
  for (let parent = outer.parent; ts.isCallExpression(parent) && parent.expression === outer; parent = outer.parent) {
    outer = parent;
  }
  return {
    kind,
    name: focusName(outer.arguments?.[0], each, sourceFile),
    statement: standsAlone(outer),
  };
}
