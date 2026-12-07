import ts from "typescript5";

/** Whether the first argument of a skip call makes it a skip: none, a string, a template without substitutions, or `true`. */
function countsAsSkip(call: ts.CallExpression): boolean {
  const first = call.arguments[0];
  if (first === undefined) return true;
  return (
    first.kind === ts.SyntaxKind.StringLiteral ||
    first.kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral ||
    first.kind === ts.SyntaxKind.TrueKeyword
  );
}

/** Whether a statement is a skip call on the callback's context parameter, or on `this` in a `function` callback. */
function isSkipStatement(statement: ts.Statement, param: string | null, allowThis: boolean): boolean {
  if (statement.kind !== ts.SyntaxKind.ExpressionStatement) return false;
  const call = (statement as ts.ExpressionStatement).expression;
  if (call.kind !== ts.SyntaxKind.CallExpression) return false;
  const callee = (call as ts.CallExpression).expression;
  if (callee.kind !== ts.SyntaxKind.PropertyAccessExpression) return false;
  const access = callee as ts.PropertyAccessExpression;
  if (access.name.text !== "skip") return false;
  const receiver = access.expression;
  const onParam =
    param !== null && receiver.kind === ts.SyntaxKind.Identifier && (receiver as ts.Identifier).text === param;
  const onThis = allowThis && receiver.kind === ts.SyntaxKind.ThisKeyword;
  return (onParam || onThis) && countsAsSkip(call as ts.CallExpression);
}

/**
 * The line of an unconditional skip call at the top of a test callback's body, else null. A skip statement is a call
 * of `.skip` on `param`, the callback's context parameter (Vitest's `ctx.skip()`, node:test's `t.skip()`; the walk
 * passes the first parameter, the second under Vitest's `.for` and none under `.each`, whose callback gets only table
 * data) or on `this` in a `function` callback (mocha's `this.skip()`), with no argument or a string, a template without
 * substitutions or `true` as its first argument. It is reached unconditionally when every statement before it is an expression, a
 * variable statement, an empty statement or a function declaration; any other statement before it (an `if`, a
 * `return`, a `throw`, a `try`, a loop, a block) ends the search. An expression body gives null.
 */
export function bodySkipLine(
  callback: ts.SignatureDeclaration,
  param: string | null,
  sourceFile: ts.SourceFile,
): number | null {
  const body = (callback as ts.FunctionLikeDeclaration).body;
  if (body === undefined || body.kind !== ts.SyntaxKind.Block) return null;
  const allowThis = callback.kind === ts.SyntaxKind.FunctionExpression;
  for (const statement of (body as ts.Block).statements) {
    if (isSkipStatement(statement, param, allowThis)) {
      return sourceFile.getLineAndCharacterOfPosition(statement.getStart(sourceFile)).line + 1;
    }
    const kind = statement.kind;
    if (
      kind !== ts.SyntaxKind.ExpressionStatement &&
      kind !== ts.SyntaxKind.VariableStatement &&
      kind !== ts.SyntaxKind.EmptyStatement &&
      kind !== ts.SyntaxKind.FunctionDeclaration
    ) {
      return null;
    }
  }
  return null;
}
