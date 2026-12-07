import ts from "typescript5";
import { MAX_TEST_IMPORTS } from "../testIndex/imports.js";
import { MAX_TEST_INDEX_DEPTH } from "../testIndex/types.js";

// The test-file side of TI02's subject-gone rule (CORE-413). Every reader takes a source file `parseTestFile` already
// parsed, so nothing here reads TypeScript before the parse (packages/core/test/parse-load-order.test.ts).

/** A static named import from a relative specifier: the module's own name for the binding, and the specifier. */
export interface RelativeImport {
  imported: string;
  specifier: string;
}

const isRelative = (specifier: string): boolean => specifier.startsWith("./") || specifier.startsWith("../");

/**
 * The static named imports of a file from a relative specifier, by local name: `import { N } from "./m"` and
 * `import { N as L } from "../m"`. A type-only clause or element, a default import, a namespace import, an imported
 * name `default` or a string name, and a specifier that does not start with `./` or `../` are left out. At most
 * `MAX_TEST_IMPORTS` named bindings are read per file. A local name bound twice keeps the later binding; the binding
 * count of the shadow guard (`bindingCounts`) then stops the rule for it anyway.
 */
export function relativeNamedImports(sourceFile: ts.SourceFile): Map<string, RelativeImport> {
  const found = new Map<string, RelativeImport>();
  let read = 0;
  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const clause = statement.importClause;
    const specifier = statement.moduleSpecifier.text;
    if (clause === undefined || clause.isTypeOnly || !isRelative(specifier)) continue;
    const bindings = clause.namedBindings;
    if (bindings === undefined || !ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) {
      if (read >= MAX_TEST_IMPORTS) return found;
      read++;
      const imported = element.propertyName ?? element.name;
      if (element.isTypeOnly || !ts.isIdentifier(imported) || imported.text === "default") continue;
      found.set(element.name.text, { imported: imported.text, specifier });
    }
  }
  return found;
}

/** Whether an expression is a call of the identifier `require`, under any member access, `await` or parentheses. */
function readsRequire(expression: ts.Expression): boolean {
  let node: ts.Expression = expression;
  for (;;) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "require")
      return true;
    if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) node = node.expression;
    else if (ts.isParenthesizedExpression(node) || ts.isAwaitExpression(node)) node = node.expression;
    else return false;
  }
}

/** Every identifier a binding name declares, destructuring patterns included. */
function bindingIdentifiers(name: ts.BindingName, into: Set<string>): void {
  if (ts.isIdentifier(name)) {
    into.add(name.text);
    return;
  }
  for (const element of name.elements) {
    if (ts.isBindingElement(element)) bindingIdentifiers(element.name, into);
  }
}

/**
 * Every name a file binds through an import, at its top level: the local and the imported name of a named import, a
 * default and a namespace import, an `import x = …` declaration, and a variable whose initializer calls `require`
 * (destructured or assigned). Type-only imports count too.
 */
export function importedNames(sourceFile: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      if (clause === undefined) continue;
      if (clause.name !== undefined) names.add(clause.name.text);
      const bindings = clause.namedBindings;
      if (bindings === undefined) continue;
      if (ts.isNamespaceImport(bindings)) {
        names.add(bindings.name.text);
        continue;
      }
      for (const element of bindings.elements) {
        names.add(element.name.text);
        if (element.propertyName !== undefined) names.add(element.propertyName.text);
      }
    } else if (ts.isImportEqualsDeclaration(statement)) {
      names.add(statement.name.text);
    } else if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (declaration.initializer !== undefined && readsRequire(declaration.initializer)) {
          bindingIdentifiers(declaration.name, names);
        }
      }
    }
  }
  return names;
}

/** The identifier a node declares, when it is a declaration the shadow guard counts; else null. */
function declaredName(node: ts.Node): ts.Identifier | null {
  if (
    ts.isVariableDeclaration(node) ||
    ts.isParameter(node) ||
    ts.isBindingElement(node) ||
    ts.isFunctionDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isClassDeclaration(node) ||
    ts.isClassExpression(node) ||
    ts.isEnumDeclaration(node) ||
    ts.isModuleDeclaration(node) ||
    ts.isInterfaceDeclaration(node) ||
    ts.isTypeAliasDeclaration(node) ||
    ts.isImportEqualsDeclaration(node) ||
    ts.isImportClause(node) ||
    ts.isNamespaceImport(node) ||
    ts.isImportSpecifier(node)
  ) {
    const name = node.name;
    return name !== undefined && ts.isIdentifier(name) ? name : null;
  }
  return null;
}

/**
 * How many times each name is bound anywhere in the file, in any scope: variables (destructuring included), parameters,
 * function and class declarations and expressions, `catch` variables, enums, namespaces, interfaces, type aliases,
 * `import x = …` declarations and every import binding. One iterative walk; null when the tree is deeper than
 * `MAX_TEST_INDEX_DEPTH`, which stops the rule.
 */
export function bindingCounts(sourceFile: ts.SourceFile): Map<string, number> | null {
  const counts = new Map<string, number>();
  const stack: Array<{ node: ts.Node; depth: number }> = [{ node: sourceFile, depth: 0 }];
  for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
    const { node, depth } = entry;
    if (depth > MAX_TEST_INDEX_DEPTH) return null;
    const name = declaredName(node);
    if (name !== null) counts.set(name.text, (counts.get(name.text) ?? 0) + 1);
    ts.forEachChild(node, (child) => {
      stack.push({ node: child, depth: depth + 1 });
    });
  }
  return counts;
}
