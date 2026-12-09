import { describe, expect, it } from "vitest";
import { MAX_FOCUS_NAME_SOURCE_CHARS } from "../src/testIndex/focus.js";
import { indexTestFileWithImports } from "../src/testIndex/indexTestFile.js";

// CORE-426: the focus records the JS/TS test index keeps for TI04. Focus markers are built from parts and no line is
// longer than 400 characters, because the repository's own CI runs TI04 over this file (a line starting with a focus
// form would fail it); long texts are built at run time.

const ON = ["on", "ly"].join("");
const FIT = ["f", "it"].join("");
const FDESC = ["f", "describe"].join("");
const FN = "() => {}";

const focusOf = (text: string, path = "a.test.ts") => indexTestFileWithImports(path, text).focus;
const lines = (...parts: string[]) => `${parts.join("\n")}\n`;

describe("CORE-426: the test index records focusing calls", () => {
  it("records each spelling once, with the right kind, name and line", () => {
    const spellings: Array<[string, "test" | "describe"]> = [
      [`it.${ON}("n", ${FN});`, "test"],
      [`test.${ON}("n", ${FN});`, "test"],
      [`describe.${ON}("n", ${FN});`, "describe"],
      [`context.${ON}("n", ${FN});`, "describe"],
      [`specify.${ON}("n", ${FN});`, "test"],
      [`test.describe.${ON}("n", ${FN});`, "describe"],
      [`it.${ON}.failing("n", ${FN});`, "test"],
      [`it.concurrent.${ON}("n", ${FN});`, "test"],
      [`${FIT}("n", ${FN});`, "test"],
      [`${FDESC}("n", ${FN});`, "describe"],
    ];
    for (const [call, kind] of spellings) {
      expect(focusOf(lines(call)), call).toEqual([{ kind, name: "n", line: 1 }]);
      expect(focusOf(lines("setup();", `setup(); ${call}`)), call).toEqual([{ kind, name: "n", line: 2 }]);
      const wrapped = call.replace(".", "\n  .");
      expect(focusOf(lines("x();", wrapped)), call).toMatchObject([{ kind, name: "n", line: 2 }]);
    }
  });

  it("reads a focusing head with any members as a focus", () => {
    const text = lines(`${FIT}.each(t)("n", ${FN});`, `${FDESC}.each(t)("m", ${FN});`, `${FIT}.skip("k", ${FN});`);
    expect(focusOf(text)).toEqual([
      { kind: "test", name: "n", line: 1 },
      { kind: "describe", name: "m", line: 2 },
      { kind: "test", name: "k", line: 3 },
    ]);
  });

  it("names an .each call after its outer call, so the table does not change the name", () => {
    const a = focusOf(lines(`it.${ON}.each([1, 2])("n", ${FN});`));
    const b = focusOf(lines(`it.${ON}.each([3, 4, 5])("n", ${FN});`));
    const c = focusOf(lines(`it.${ON}.each([1, 2])("other", ${FN});`));
    expect(a).toEqual([{ kind: "test", name: "n", line: 1 }]);
    expect(b).toEqual(a);
    expect(c).toEqual([{ kind: "test", name: "other", line: 1 }]);
  });

  it("records a focus-named call that is not a test (the widened false positive)", () => {
    const text = lines('it("a", () => {', `  expect(${FIT}(points)).toBe(1);`, "});");
    expect(focusOf(text)).toEqual([{ kind: "test", name: "points", line: 2 }]);
  });

  it("still gives the records of a text with one syntax error", () => {
    const text = lines(`it.${ON}("a", ${FN});`, "const x = ;");
    expect(focusOf(text)).toEqual([{ kind: "test", name: "a", line: 1 }]);
  });

  it("reads an alias call, and a changed alias declaration alone changes the records", () => {
    const base = lines("const f = it;", `f("a", ${FN});`);
    const head = lines(`const f = it.${ON};`, `f("a", ${FN});`);
    expect(focusOf(base)).toEqual([]);
    expect(focusOf(head)).toEqual([{ kind: "test", name: "a", line: 2 }]);
  });

  it("reads strings, templates, comments, other words and a doubly bound alias as no focus", () => {
    const text = lines(
      `const s = "it.${ON}('a', fn)";`,
      `const t = \`\nit.${ON}("a", fn);\n\`;`,
      `// it.${ON}("a", fn);`,
      `/* ${FIT}("a", fn); */`,
      `suite.${ON}("a", ${FN});`,
      `it.skip.${ON}("a", ${FN});`,
      `xit.${ON}("a", ${FN});`,
      `solver.${FIT}(x);`,
      `const g = it.${ON};`,
      "function h(g) { return g; }",
      `g("a", ${FN});`,
    );
    expect(focusOf(text)).toEqual([]);
  });

  // PR 363 review: the index reads these callee shapes, which the line reader never read, wherever the lines break.
  it("reads the callee shapes a runner runs as a focus: ?., literal keys, parentheses, assertions, globalThis. and new", () => {
    const shapes: Array<[string, "test" | "describe"]> = [
      [`it?.${ON}("a", ${FN});`, "test"],
      [`it.${ON}?.("a", ${FN});`, "test"],
      [`it["${ON}"]("a", ${FN});`, "test"],
      [`it[\`${ON}\`]("a", ${FN});`, "test"],
      [`(it.${ON})("a", ${FN});`, "test"],
      [`it!.${ON}("a", ${FN});`, "test"],
      [`it.${ON}!("a", ${FN});`, "test"],
      [`(it as any).${ON}("a", ${FN});`, "test"],
      [`(it.${ON} satisfies unknown as any)("a", ${FN});`, "test"],
      [`globalThis.it.${ON}("a", ${FN});`, "test"],
      [`globalThis.describe.${ON}("a", ${FN});`, "describe"],
      [`globalThis.${FIT}("a", ${FN});`, "test"],
      [`globalThis.\n  it.${ON}("a", ${FN});`, "test"],
      [`new it.${ON}("a", function () {});`, "test"],
      [`new\n  it.${ON}("a", function () {});`, "test"],
    ];
    for (const [shape, kind] of shapes) {
      expect(focusOf(lines(shape)), shape).toEqual([{ kind, name: "a", line: 1 }]);
    }
  });

  it("does not read the callee shapes no runner exposes or that need more than a literal", () => {
    const shapes = [
      `i\\u0074.${ON}("a", ${FN});`,
      `it["\\x6f${ON.slice(1)}"]("a", ${FN});`,
      `it[key]("a", ${FN});`,
      `(0, it.${ON})("a", ${FN});`,
      `it.${ON}.each\`a\${1}\`("a", ${FN});`,
      `global.it.${ON}("a", ${FN});`,
      `vi.it.${ON}("a", ${FN});`,
      `globalThis.f("a", ${FN});`,
    ];
    for (const shape of shapes) expect(focusOf(lines(shape)), shape).toEqual([]);
  });

  it("reads at most MAX_FOCUS_NAME_SOURCE_CHARS characters of a name", () => {
    const long = `[${"a".repeat(MAX_FOCUS_NAME_SOURCE_CHARS + 50)}]`;
    const longer = `[${"a".repeat(MAX_FOCUS_NAME_SOURCE_CHARS + 50)}b]`;
    const one = focusOf(lines(`${FIT}(${long});`)) ?? [];
    const two = focusOf(lines(`${FIT}(${longer});`)) ?? [];
    expect(one).toHaveLength(1);
    expect(one[0]?.name.length).toBe(500);
    expect(two).toEqual(one);
    const short = focusOf(lines(`${FIT}([1,   2]);`)) ?? [];
    expect(short).toEqual([{ kind: "test", name: "[1, 2]", line: 1 }]);
  });

  it("gives one record per level of nested focusing calls, all on line 1", () => {
    const depth = 40;
    const text = lines(`${`${FIT}(`.repeat(depth)}1${")".repeat(depth)};`);
    const records = focusOf(text) ?? [];
    expect(records).toHaveLength(depth);
    expect(records.every((r) => r.line === 1 && r.kind === "test")).toBe(true);
  });

  it("gives no focus key for a refusal, and leaves blocks, mocks and imports as they were", () => {
    const refused = indexTestFileWithImports("a.test.ts", "const = ;\n".repeat(12));
    expect(refused.result.parsed).toBe(false);
    expect(Object.keys(refused).sort()).toEqual(["imports", "result"]);

    const text = lines(`it.${ON}("a", ${FN});`);
    const parsed = indexTestFileWithImports("a.test.ts", text);
    expect(parsed.result.parsed).toBe(true);
    if (parsed.result.parsed) expect(parsed.result.tests.map((t) => t.name)).toEqual(["a"]);
    expect(parsed.focus).toHaveLength(1);
  });
});
