import ts from "typescript5";
import { blockCall } from "../testIndex/blocks.js";
import { type ConstAlias, readConstAliases } from "../testIndex/constAliases.js";
import { MAX_TEST_INDEX_DEPTH, type TestBlock } from "../testIndex/types.js";

// The call side of TI02's subject-gone rule (CORE-413). It takes a source file `parseTestFile` already parsed, so
// nothing here reads TypeScript before the parse (packages/core/test/parse-load-order.test.ts).

/** The calls of one parsed file by line span, with the file and its top-level `const` aliases (see `testCallIndex`). */
export interface TestCallIndex {
  sourceFile: ts.SourceFile;
  bySpan: Map<string, ts.CallExpression[]>;
  aliases: ReadonlyMap<string, ConstAlias>;
}

const spanKey = (line: number, endLine: number): string => `${line}:${endLine}`;

/**
 * The calls of a parsed file by the lines they start and end on (a call that is the callee of another call left out, as
 * the test index reads it), from one iterative walk of the whole file, which the caller keeps for every candidate of
 * the file. Null when the tree is deeper than `MAX_TEST_INDEX_DEPTH`.
 */
export function testCallIndex(sourceFile: ts.SourceFile): TestCallIndex | null {
  const lineOf = (position: number): number => sourceFile.getLineAndCharacterOfPosition(position).line + 1;
  const aliases = readConstAliases(sourceFile);
  const bySpan = new Map<string, ts.CallExpression[]>();
  const stack: Array<{ node: ts.Node; depth: number }> = [{ node: sourceFile, depth: 0 }];
  for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
    const { node, depth } = entry;
    if (depth > MAX_TEST_INDEX_DEPTH) return null;
    if (ts.isCallExpression(node)) {
      const parent = node.parent;
      if (parent === undefined || !ts.isCallExpression(parent) || parent.expression !== node) {
        const key = spanKey(lineOf(node.getStart(sourceFile)), lineOf(node.end));
        const list = bySpan.get(key);
        if (list === undefined) bySpan.set(key, [node]);
        else list.push(node);
      }
    }
    ts.forEachChild(node, (child) => {
      stack.push({ node: child, depth: depth + 1 });
    });
  }
  return { sourceFile, bySpan, aliases };
}

/**
 * The identifiers called by the test `block` of the indexed file: each identifier that is the callee of a call inside
 * the test's callback (`L(…)`, also inside `expect(…)` or after `await`). `new L(…)`, member calls and plain references
 * are not calls here. The test is located as the one call whose start and end lines are the block's, that the test
 * index reads as a test of the same name with a callback. Null when no call or more than one matches, or when a walk
 * goes deeper than `MAX_TEST_INDEX_DEPTH`: nothing is softened then.
 */
export function calledNames(calls: TestCallIndex, block: TestBlock): Set<string> | null {
  const { sourceFile } = calls;
  const callbacks: ts.Node[] = [];
  for (const call of calls.bySpan.get(spanKey(block.line, block.endLine)) ?? []) {
    const found = blockCall(call, sourceFile, null, calls.aliases);
    if (found !== null && found.kind === "test" && found.name === block.name && found.callback !== null) {
      callbacks.push(found.callback);
    }
  }
  if (callbacks.length !== 1) return null;
  const names = new Set<string>();
  const stack: Array<{ node: ts.Node; depth: number }> = [{ node: callbacks[0] as ts.Node, depth: 0 }];
  for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
    const { node, depth } = entry;
    if (depth > MAX_TEST_INDEX_DEPTH) return null;
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) names.add(node.expression.text);
    ts.forEachChild(node, (child) => {
      stack.push({ node: child, depth: depth + 1 });
    });
  }
  return names;
}
