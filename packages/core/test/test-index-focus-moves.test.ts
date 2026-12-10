import { describe, expect, it } from "vitest";
import { indexTestFileWithImports } from "../src/testIndex/indexTestFile.js";

// CORE-426 (PR 363 re-review): the statement test the JS/TS test index keeps beside each focus record, which TI04 reads
// to tell a moved or edited focus from a new one. Focus markers are built from parts, so no line of this file starts
// with a focus form (the repository's own CI runs TI04 over it).

const ON = ["on", "ly"].join("");
const FN = "() => {}";
const lines = (...parts: string[]) => `${parts.join("\n")}\n`;
const movesOf = (text: string) => {
  const indexed = indexTestFileWithImports("a.test.ts", text);
  expect(indexed.focusMoves).toHaveLength(indexed.focus?.length ?? -1);
  return indexed.focusMoves ?? [];
};

describe("CORE-426: the test index keeps whether a focus record's call stands as a statement of its own", () => {
  it("marks a call that stands as its own statement at the top level, in a function body or a concise arrow body", () => {
    const texts = [
      `it.${ON}("a", ${FN});`,
      `describe("s", () => {\n  it.${ON}("a", ${FN});\n});`,
      `function helper() {\n  it.${ON}("a", ${FN});\n}`,
      `describe("s", () => it.${ON}("a", ${FN}));`,
      `namespace N {\n  it.${ON}("a", ${FN});\n}`,
      `setup(); it.${ON}("a", ${FN});`,
      `it.${ON}.each([1])("n %s", ${FN});`,
      `const f = it.${ON};\nf("a", ${FN});`,
      `new it.${ON}("a", function () {});`,
    ];
    for (const text of texts) expect(movesOf(lines(text)), text).toEqual([{ statement: true }]);
  });

  it("does not mark a call under a condition, a loop, an operator or inside another expression", () => {
    const texts = [
      `false && it.${ON}("a", ${FN});`,
      `if (flag) it.${ON}("a", ${FN});`,
      `if (flag) {\n  it.${ON}("a", ${FN});\n}`,
      `for (const x of xs) it.${ON}("a", ${FN});`,
      `{\n  it.${ON}("a", ${FN});\n}`,
      `const r = it.${ON}("a", ${FN});`,
      `async function f() {\n  await it.${ON}("a", ${FN});\n}`,
      `flag ? it.${ON}("a", ${FN}) : 0;`,
      `expect(it.${ON}("a", ${FN})).toBe(1);`,
    ];
    for (const text of texts) expect(movesOf(lines(text)), text).toEqual([{ statement: false }]);
  });

  it("keeps one entry per focus record, in the same order, for nested calls", () => {
    const fit = ["f", "it"].join("");
    expect(movesOf(lines(`${fit}(${fit}("a"));`))).toEqual([{ statement: true }, { statement: false }]);
  });

  it("gives empty focusMoves for a file with no focus, and none for a refusal", () => {
    expect(indexTestFileWithImports("a.test.ts", lines(`it("a", ${FN});`)).focusMoves).toEqual([]);
    const refused = indexTestFileWithImports("a.test.ts", 5 as unknown as string);
    expect("focusMoves" in refused).toBe(false);
  });
});
