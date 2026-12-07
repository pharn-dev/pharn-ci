import ts from "typescript5";

// The module side of TI02's subject-gone rule (CORE-413), read from a module's syntax tree at the merge base and at
// HEAD. Each reader takes a source file `parseTestFile` already parsed, so nothing here reads TypeScript before the
// parse (packages/core/test/parse-load-order.test.ts). `exportNames` of movedExports.ts reads diff lines one at a time
// and sees no declaration that is not exported, so it is not used here.

function hasModifier(node: ts.Node, kind: ts.SyntaxKind): boolean {
  return ts.canHaveModifiers(node) && (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === kind);
}

const isExported = (node: ts.Node): boolean => hasModifier(node, ts.SyntaxKind.ExportKeyword);
const isDefault = (node: ts.Node): boolean => hasModifier(node, ts.SyntaxKind.DefaultKeyword);

/** Whether a binding name declares `name`, destructuring patterns included. */
function bindsName(binding: ts.BindingName, name: string): boolean {
  if (ts.isIdentifier(binding)) return binding.text === name;
  return binding.elements.some((element) => ts.isBindingElement(element) && bindsName(element.name, name));
}

/**
 * Whether the module exports `name` (the merge-base side): an exported function or class declaration of that name with
 * no `default` modifier (`export default function N` exports the name `default`), an exported `const`, `let` or `var`
 * with the identifier binding `name`, or an element of a local `export { … }` list (no `from`, not type-only) whose
 * exported name is `name`.
 */
export function exportsName(sourceFile: ts.SourceFile, name: string): boolean {
  for (const statement of sourceFile.statements) {
    if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) {
      if (statement.name?.text === name && isExported(statement) && !isDefault(statement)) return true;
    } else if (ts.isVariableStatement(statement)) {
      if (!isExported(statement)) continue;
      const declarations = statement.declarationList.declarations;
      if (declarations.some((declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === name)) {
        return true;
      }
    } else if (ts.isExportDeclaration(statement)) {
      const clause = statement.exportClause;
      if (statement.moduleSpecifier !== undefined || statement.isTypeOnly || clause === undefined) continue;
      if (!ts.isNamedExports(clause)) continue;
      if (clause.elements.some((element) => !element.isTypeOnly && element.name.text === name)) return true;
    }
  }
  return false;
}

/** Whether a top-level declaration or import of the module binds `name`. */
function declaresName(statement: ts.Statement, name: string): boolean {
  if (
    ts.isFunctionDeclaration(statement) ||
    ts.isClassDeclaration(statement) ||
    ts.isEnumDeclaration(statement) ||
    ts.isInterfaceDeclaration(statement) ||
    ts.isTypeAliasDeclaration(statement) ||
    ts.isModuleDeclaration(statement) ||
    ts.isImportEqualsDeclaration(statement)
  ) {
    const own = statement.name;
    return own !== undefined && ts.isIdentifier(own) && own.text === name;
  }
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.some((declaration) => bindsName(declaration.name, name));
  }
  if (ts.isImportDeclaration(statement)) {
    const clause = statement.importClause;
    if (clause === undefined) return false;
    if (clause.name?.text === name) return true;
    const bindings = clause.namedBindings;
    if (bindings === undefined) return false;
    if (ts.isNamespaceImport(bindings)) return bindings.name.text === name;
    return bindings.elements.some((element) => element.name.text === name);
  }
  return false;
}

/** Whether an expression names `module.exports` (any member of it included) or a member of `exports`. */
function isCommonJsExport(target: ts.Expression): boolean {
  let node: ts.Expression = target;
  let parts = 0;
  while (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    if (
      ts.isIdentifier(node.expression) &&
      node.expression.text === "module" &&
      ts.isPropertyAccessExpression(node) &&
      node.name.text === "exports"
    ) {
      return true;
    }
    node = node.expression;
    parts++;
  }
  return ts.isIdentifier(node) && node.text === "exports" && parts > 0;
}

/** Whether a top-level expression statement assigns to `module.exports` or `exports.*`, in a chain of `=` included. */
function assignsCommonJs(statement: ts.Statement): boolean {
  if (!ts.isExpressionStatement(statement)) return false;
  let expression: ts.Expression = statement.expression;
  while (ts.isParenthesizedExpression(expression)) expression = expression.expression;
  while (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
    if (isCommonJsExport(expression.left)) return true;
    expression = expression.right;
  }
  return false;
}

/**
 * Whether the module still declares or offers `name` (the HEAD side): a top-level declaration or binding of that name of
 * any kind (function, class, variable with destructuring, enum, namespace, interface, type alias, import); an export
 * list element, with or without `from`, whose exported name is `name`; any `export *`; an `export =`; an
 * `export default` of the identifier `name`; or a top-level assignment to `module.exports` or `exports.*`. Its negation
 * is the "gone at HEAD" condition of the rule.
 */
export function stillOffersName(sourceFile: ts.SourceFile, name: string): boolean {
  for (const statement of sourceFile.statements) {
    if (declaresName(statement, name)) return true;
    if (ts.isExportDeclaration(statement)) {
      const clause = statement.exportClause;
      if (clause === undefined || !ts.isNamedExports(clause)) return true;
      if (clause.elements.some((element) => element.name.text === name)) return true;
    } else if (ts.isExportAssignment(statement)) {
      if (statement.isExportEquals === true) return true;
      if (ts.isIdentifier(statement.expression) && statement.expression.text === name) return true;
    } else if (assignsCommonJs(statement)) {
      return true;
    }
  }
  return false;
}
