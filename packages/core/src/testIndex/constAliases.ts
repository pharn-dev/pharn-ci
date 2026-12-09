import ts from "typescript5";
import { isJsName, isJsTestHead } from "../jsTestNames.js";
import { isIndexBlockWord } from "./blocks.js";
import { MAX_TEST_INDEX_DEPTH } from "./types.js";

/**
 * A same-file top-level `const` alias of a test runner spelling: `const d = describe.skip;` gives `d` with the root
 * `describe`, the members `["skip"]` and the spelling `describe.skip`.
 */
export interface ConstAlias {
  root: string;
  members: readonly string[];
  spelling: string;
}

/** The most `.name` members an alias spelling may have after its head word; every runner spelling the index knows fits. */
export const MAX_ALIAS_MEMBERS = 3;
/** The longest alias spelling (head word and members joined with `.`), so a line re-read adds a bounded text. */
export const MAX_ALIAS_SPELLING_CHARS = 64;

/** Whether the identifier is written with no escape: its source text is its decoded text. */
export function isPlain(id: ts.Identifier, sourceFile: ts.SourceFile): boolean {
  return sourceFile.text.slice(id.getStart(sourceFile), id.end) === id.text;
}

/** The alias an initializer spells, or null when it is any other shape (see `readConstAliases`). */
function spellingOf(initializer: ts.Expression, sourceFile: ts.SourceFile): ConstAlias | null {
  const members: string[] = [];
  let current: ts.Expression = initializer;
  while (ts.isPropertyAccessExpression(current)) {
    if (current.questionDotToken !== undefined) return null;
    const member = current.name;
    if (!ts.isIdentifier(member) || !isJsName(member.text) || !isPlain(member, sourceFile)) return null;
    members.push(member.text);
    if (members.length > MAX_ALIAS_MEMBERS) return null;
    current = current.expression;
  }
  if (!ts.isIdentifier(current) || !isJsName(current.text) || !isPlain(current, sourceFile)) return null;
  if (!isJsTestHead(current.text)) return null;
  members.reverse();
  const spelling = [current.text, ...members].join(".");
  if (spelling.length > MAX_ALIAS_SPELLING_CHARS) return null;
  return { root: current.text, members, spelling };
}

/** The top-level `const` declarators that may be aliases, by name. */
function candidatesOf(sourceFile: ts.SourceFile): Map<string, ConstAlias> {
  const candidates = new Map<string, ConstAlias>();
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    if ((statement.declarationList.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const) continue;
    if (statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.DeclareKeyword) === true) continue;
    for (const declaration of statement.declarationList.declarations) {
      const name = declaration.name;
      if (!ts.isIdentifier(name) || declaration.initializer === undefined) continue;
      const text = name.text;
      if (!isJsName(text) || isJsTestHead(text) || isIndexBlockWord(text) || !isPlain(name, sourceFile)) continue;
      const alias = spellingOf(declaration.initializer, sourceFile);
      if (alias !== null) candidates.set(text, alias);
    }
  }
  return candidates;
}

/** Whether the operator token is `=` or any compound assignment (the public `FirstAssignment`..`LastAssignment` range). */
function isAssignmentOperator(kind: ts.SyntaxKind): boolean {
  return kind >= ts.SyntaxKind.FirstAssignment && kind <= ts.SyntaxKind.LastAssignment;
}

/** An entry of the binding walk: a node, its depth, and whether it sits in the target of a destructuring assignment. */
interface Entry {
  node: ts.Node;
  depth: number;
  target: boolean;
}

/**
 * The same-file top-level `const` aliases of a parsed test file, by name.
 *
 * A candidate is a declarator of a top-level `const` statement (`export const` too; not `let`, `var`, `using`, `await
 * using` or `declare`) whose name is one name of the shared grammar (`isJsName`) that is neither a head word of the line
 * reader nor a word the test index reads (`isIndexBlockWord`), and whose initializer is a bare spelling: an identifier
 * that is a line-reader head word, or a chain of at most three `.name` members after it, at most 64 characters in all,
 * with no `?.`. The name and every identifier of the initializer must be written with no escape, because the line reader
 * cannot read one. A call, an element access, parentheses, a cast, a conditional, an alias of an alias and destructuring
 * are never candidates.
 *
 * A candidate is kept only when its name is bound exactly once in the file, by its own declaration. These count as
 * bindings: the name of a variable declaration (a catch variable and a `for (const d of ...)` too), a binding element, a
 * parameter, a function, class, enum or namespace declaration or expression, an imported name (default, namespace,
 * named, or `import x = ...`), the identifier on the left of an assignment (compound and logical ones too), the operand of `++` and
 * `--`, the identifier of a `for...of` or `for...in` head, and every identifier of a candidate name inside the target of a
 * destructuring assignment (except a property name; this is over-inclusive on purpose, and it can only stop a name from
 * being read on that side). A name stopped on one side only changes what TI03 and TI04 read: a miss when the head side
 * is the one stopped, and, for TI04 on an indexed file, a focus the base already had through the alias read as added
 * when only the base side is stopped (`docs/LIMITS.md`, "What TI04 misses"). Type-only declarations do not count.
 *
 * The count is made on one side's own parsed text, so another binding added or removed elsewhere in the file changes the
 * reading on that side only. A file whose tree is deeper than `MAX_TEST_INDEX_DEPTH` gives an empty map (the index then
 * refuses the file as `too-deep`). The walk is one pass with an explicit stack, and it is skipped when there is no
 * candidate. Every `ts.` value is read inside a function, never at module level: the Action loads TypeScript lazily.
 */
export function readConstAliases(sourceFile: ts.SourceFile): ReadonlyMap<string, ConstAlias> {
  const candidates = candidatesOf(sourceFile);
  if (candidates.size === 0) return candidates;

  const counts = new Map<string, number>();
  const bind = (name: ts.Node | undefined): void => {
    if (name === undefined || !ts.isIdentifier(name) || !candidates.has(name.text)) return;
    counts.set(name.text, (counts.get(name.text) ?? 0) + 1);
  };

  const stack: Entry[] = [{ node: sourceFile, depth: 0, target: false }];
  const children: ts.Node[] = [];
  for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
    const { node, depth } = entry;
    if (depth > MAX_TEST_INDEX_DEPTH) return new Map();

    let targetChild: ts.Node | undefined;
    if (entry.target && ts.isIdentifier(node)) {
      const parent = node.parent;
      if (!(parent !== undefined && ts.isPropertyAssignment(parent) && parent.name === node)) bind(node);
    }
    if (
      ts.isVariableDeclaration(node) ||
      ts.isBindingElement(node) ||
      ts.isParameter(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isClassDeclaration(node) ||
      ts.isClassExpression(node) ||
      ts.isEnumDeclaration(node) ||
      ts.isModuleDeclaration(node) ||
      ts.isImportClause(node) ||
      ts.isNamespaceImport(node) ||
      ts.isImportSpecifier(node) ||
      ts.isImportEqualsDeclaration(node)
    ) {
      bind(node.name);
    } else if (ts.isBinaryExpression(node)) {
      if (isAssignmentOperator(node.operatorToken.kind)) {
        bind(node.left);
        if (ts.isArrayLiteralExpression(node.left) || ts.isObjectLiteralExpression(node.left)) targetChild = node.left;
      }
    } else if (ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) {
      if (node.operator === ts.SyntaxKind.PlusPlusToken || node.operator === ts.SyntaxKind.MinusMinusToken) {
        bind(node.operand);
      }
    } else if (ts.isForOfStatement(node) || ts.isForInStatement(node)) {
      bind(node.initializer);
      if (ts.isArrayLiteralExpression(node.initializer) || ts.isObjectLiteralExpression(node.initializer)) {
        targetChild = node.initializer;
      }
    }

    children.length = 0;
    ts.forEachChild(node, (child) => {
      children.push(child);
    });
    for (let i = children.length - 1; i >= 0; i--) {
      const child = children[i] as ts.Node;
      stack.push({ node: child, depth: depth + 1, target: entry.target || child === targetChild });
    }
  }

  const kept = new Map<string, ConstAlias>();
  for (const [name, alias] of candidates) if (counts.get(name) === 1) kept.set(name, alias);
  return kept;
}
