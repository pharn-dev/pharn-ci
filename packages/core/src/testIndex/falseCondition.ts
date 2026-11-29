import ts from "typescript5";

/**
 * Whether an `if` condition is one of seven literal falsy spellings: `false`, `null`, `undefined`, the numeric literal
 * `0`, an empty string literal (`""` or `''`), `!true` and `!1`. Syntax only: no parentheses are unwrapped and nothing
 * is evaluated, so `(false)`, `1 === 2`, `false && x` and a variable holding `false` are not literals here.
 */
export function isLiteralFalse(expression: ts.Expression): boolean {
  switch (expression.kind) {
    case ts.SyntaxKind.FalseKeyword:
    case ts.SyntaxKind.NullKeyword:
      return true;
    case ts.SyntaxKind.Identifier:
      return (expression as ts.Identifier).text === "undefined";
    case ts.SyntaxKind.NumericLiteral:
      return (expression as ts.NumericLiteral).text === "0";
    case ts.SyntaxKind.StringLiteral:
      return (expression as ts.StringLiteral).text === "";
    case ts.SyntaxKind.PrefixUnaryExpression: {
      const unary = expression as ts.PrefixUnaryExpression;
      if (unary.operator !== ts.SyntaxKind.ExclamationToken) return false;
      const operand = unary.operand;
      if (operand.kind === ts.SyntaxKind.TrueKeyword) return true;
      return operand.kind === ts.SyntaxKind.NumericLiteral && (operand as ts.NumericLiteral).text === "1";
    }
    default:
      return false;
  }
}
