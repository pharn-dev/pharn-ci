import ts from "typescript5";

/**
 * The modules whose exports TI17's shadow form treats as a test runner's names: exactly these six.
 * `node:assert/strict` and `assert/strict` are deliberately absent: they are not in the list the design names, so a
 * file that gets `assert` only from them has no runner name.
 */
export const RUNNER_MODULES: ReadonlySet<string> = new Set([
  "vitest",
  "@jest/globals",
  "node:test",
  "node:assert",
  "assert",
  "chai",
]);

/** The names a test file takes from its runner and that a local binding can shadow. */
export const RUNNER_NAMES: ReadonlySet<string> = new Set(["expect", "assert", "it", "test", "describe"]);

/** The runner names of one parsed file, each list sorted. */
export interface RunnerNames {
  /** Local names bound from one of the runner modules, by an import declaration or by a `require` binding. */
  imported: string[];
  /** Names called as a global (`it.skip(`, `assert.equal(`) with no binding of that name anywhere in the file. */
  global: string[];
}

export interface RunnerNameCollector {
  /** Reads one node; constant work per node. */
  visit(node: ts.Node): void;
  result(): RunnerNames;
}

function moduleOfRequire(expression: ts.Expression | undefined): string | null {
  let at = expression;
  while (at !== undefined && at.kind === ts.SyntaxKind.PropertyAccessExpression) {
    at = (at as ts.PropertyAccessExpression).expression;
  }
  if (at === undefined || at.kind !== ts.SyntaxKind.CallExpression) return null;
  const call = at as ts.CallExpression;
  const callee = call.expression;
  if (callee.kind !== ts.SyntaxKind.Identifier || (callee as ts.Identifier).text !== "require") return null;
  if (call.arguments.length !== 1) return null;
  const argument = call.arguments[0];
  if (argument === undefined || argument.kind !== ts.SyntaxKind.StringLiteral) return null;
  const specifier = (argument as ts.StringLiteral).text;
  return RUNNER_MODULES.has(specifier) ? specifier : null;
}

/** Builds the collector for one file walk. */
export function createRunnerNameCollector(): RunnerNameCollector {
  const imported = new Set<string>();
  const called = new Set<string>();
  const bound = new Set<string>();

  const take = (name: ts.Node | undefined, into: Set<string>): void => {
    if (name !== undefined && name.kind === ts.SyntaxKind.Identifier) {
      const text = (name as ts.Identifier).text;
      if (RUNNER_NAMES.has(text)) into.add(text);
    }
  };

  const visitImport = (declaration: ts.ImportDeclaration): void => {
    const clause = declaration.importClause;
    if (clause === undefined) return;
    const specifier = declaration.moduleSpecifier;
    const fromRunner =
      !clause.isTypeOnly &&
      specifier.kind === ts.SyntaxKind.StringLiteral &&
      RUNNER_MODULES.has((specifier as ts.StringLiteral).text);
    take(clause.name, bound);
    if (fromRunner) take(clause.name, imported);
    const bindings = clause.namedBindings;
    if (bindings === undefined) return;
    if (bindings.kind === ts.SyntaxKind.NamespaceImport) {
      take((bindings as ts.NamespaceImport).name, bound);
      if (fromRunner) take((bindings as ts.NamespaceImport).name, imported);
      return;
    }
    for (const element of (bindings as ts.NamedImports).elements) {
      take(element.name, bound);
      if (fromRunner && !element.isTypeOnly) take(element.name, imported);
    }
  };

  const visitRequire = (declaration: ts.VariableDeclaration): void => {
    if (moduleOfRequire(declaration.initializer) === null) return;
    const name = declaration.name;
    if (name.kind === ts.SyntaxKind.Identifier) {
      take(name, imported);
      return;
    }
    if (name.kind === ts.SyntaxKind.ObjectBindingPattern) {
      for (const element of (name as ts.ObjectBindingPattern).elements) take(element.name, imported);
    }
  };

  const visitCall = (call: ts.CallExpression): void => {
    let at: ts.Expression = call.expression;
    while (at.kind === ts.SyntaxKind.PropertyAccessExpression) at = (at as ts.PropertyAccessExpression).expression;
    take(at, called);
  };

  return {
    visit(node) {
      switch (node.kind) {
        case ts.SyntaxKind.ImportDeclaration:
          visitImport(node as ts.ImportDeclaration);
          break;
        case ts.SyntaxKind.VariableDeclaration:
          take((node as ts.VariableDeclaration).name, bound);
          visitRequire(node as ts.VariableDeclaration);
          break;
        case ts.SyntaxKind.BindingElement:
        case ts.SyntaxKind.Parameter:
        case ts.SyntaxKind.FunctionDeclaration:
        case ts.SyntaxKind.FunctionExpression:
        case ts.SyntaxKind.ClassDeclaration:
          take((node as ts.NamedDeclaration).name, bound);
          break;
        case ts.SyntaxKind.CallExpression:
          visitCall(node as ts.CallExpression);
          break;
        default:
          break;
      }
    },
    result() {
      return {
        imported: [...imported].sort(),
        global: [...called].filter((name) => !bound.has(name)).sort(),
      };
    },
  };
}
