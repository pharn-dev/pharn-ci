import { describe, expect, it } from "vitest";
import type { TestIntegritySignal } from "../src/report.js";
import type { Labelled } from "../src/signals/matcherStrength.js";
import { withAffixPairs } from "../src/signals/pyAffixPairs.js";
import { detectTI06 } from "../src/signals/ti06.js";
import type { TestBlock } from "../src/testIndex/types.js";

// CORE-645: TI06 reads `assert S.endswith(A)` with `assert not S.endswith(AA)` (and the startswith pair) as one exact
// assertion in a Python test. The bodies below are the Python index's normalized text and the chains are what it
// writes for them. The closed list and every fail-closed rule are pinned here, through detectTI06() and directly.

const PATH = "tests/test_render.py";
const NAME = "test_render_line_ends_with_one_newline";

function block(body: string, chains: string[]): TestBlock {
  return {
    kind: "test",
    name: NAME,
    nameDynamic: false,
    path: [NAME],
    line: 4,
    endLine: 8,
    modifiers: [],
    body,
    bodyHash: "00000000",
    assertionCount: chains.length,
    assertions: chains.map((chain, i) => ({
      chain,
      line: 5 + i,
      awaited: false,
      inTryCatch: false,
      afterEarlyReturn: false,
    })),
    guards: [],
  };
}

function run(base: TestBlock, head: TestBlock, mode: "block" | "warn" = "warn"): TestIntegritySignal[] {
  return detectTI06({ pairs: [{ basePath: PATH, headPath: PATH, base, head }] }, mode);
}

const BASE = block('out = render("a") assert out.count("\\n") == 1', ["assert =="]);
const PAIR = ["assert truthy", "assert not"];
const headOf = (body: string, chains: string[] = PAIR) => block(`out = render("a") ${body}`, chains);

/** Every finding's detail holds fixed text and labels only: no test name and no assertion text. */
function expectFixedText(signals: TestIntegritySignal[]): void {
  for (const signal of signals) {
    expect(signal.detail).toMatch(/^The test was weakened: [A-Za-z =→,]+\.$/);
    expect(signal.detail).not.toContain(NAME);
    expect(signal.detail).not.toContain("render");
    expect(signal.detail).not.toContain("out");
  }
}

const WEAKENED = "The test was weakened: assert == → assert not, assert truthy.";

describe("TI06 and the Python endswith and startswith pair", () => {
  it("gives no finding for the endswith pair, in modes warn and block", () => {
    const head = headOf('assert out.endswith("\\n") assert not out.endswith("\\n\\n")');
    expect(run(BASE, head, "warn")).toEqual([]);
    expect(run(BASE, head, "block")).toEqual([]);
  });

  it("gives no finding for the startswith pair", () => {
    expect(run(BASE, headOf('assert out.startswith("\\n") assert not out.startswith("\\n\\n")'))).toEqual([]);
  });

  it("gives no finding for the single-quote pair, a dotted subject, a `;` and a trailing word", () => {
    expect(run(BASE, headOf("assert out.endswith('\\n') assert not out.endswith('\\n\\n')"))).toEqual([]);
    expect(run(BASE, headOf('assert r.out.endswith("a") assert not r.out.endswith("aa")'))).toEqual([]);
    expect(run(BASE, headOf('assert out.endswith("a"); assert not out.endswith("aa"); x = 1'))).toEqual([]);
  });

  it("gives no finding when the negated statement comes first", () => {
    expect(
      run(BASE, headOf('assert not out.endswith("aa") assert out.endswith("a")', ["assert not", "assert truthy"])),
    ).toEqual([]);
  });

  for (const [title, body] of [
    ["mixed quotes", `assert out.endswith("a") assert not out.endswith('aa')`],
    ["an f prefix", 'assert out.endswith(f"a") assert not out.endswith(f"aa")'],
    ["an r prefix", 'assert out.endswith(r"a") assert not out.endswith(r"aa")'],
    ["a b prefix", 'assert out.endswith(b"a") assert not out.endswith(b"aa")'],
    ["a call as the subject", 'assert render().endswith("a") assert not render().endswith("aa")'],
    ["a subscript as the subject", 'assert out[0].endswith("a") assert not out[0].endswith("aa")'],
    ["a space before the dot", 'assert out .endswith("a") assert not out .endswith("aa")'],
    ["an empty first literal", 'assert out.endswith("") assert not out.endswith("")'],
    ["endswith with not startswith", 'assert out.endswith("a") assert not out.startswith("aa")'],
    ["a newline with a carriage return and a newline", 'assert out.endswith("\\n") assert not out.endswith("\\r\\n")'],
    ["two subjects", 'assert out.endswith("a") assert not err.endswith("aa")'],
    ["a triple-quoted literal", 'assert out.endswith("""a""") assert not out.endswith("""aa""")'],
    ["an assertion message on the first", 'assert out.endswith("a"), "m" assert not out.endswith("aa")'],
    ["an assertion message on the second", 'assert out.endswith("a") assert not out.endswith("aa"), "m"'],
    ["a longer condition", 'assert out.endswith("a") and ok assert not out.endswith("aa")'],
    ["an equality after the call", 'assert out.endswith("a") == True assert not out.endswith("aa")'],
    ["a space inside the call", 'assert out.endswith( "a") assert not out.endswith( "aa")'],
    ["a space before the parenthesis", 'assert out.endswith ("a") assert not out.endswith ("aa")'],
  ] as const) {
    it(`keeps the finding for ${title}`, () => {
      const signals = run(BASE, headOf(body));
      expect(signals.map((s) => [s.id, s.severity, s.detail])).toEqual([["TI06", "warn", WEAKENED]]);
      expectFixedText(signals);
    });
  }

  it("keeps the finding for a single endswith", () => {
    const signals = run(BASE, headOf('assert out.endswith("\\n")', ["assert truthy"]));
    expect(signals.map((s) => s.detail)).toEqual(["The test was weakened: assert == → assert truthy."]);
  });

  it("does not read a pair inside a string literal or a docstring", () => {
    const text = `assert out.endswith("a") assert not out.endswith("aa")`;
    for (const body of [`x = '''${text}'''`, `x = """${text}"""`, `x = '${text.replaceAll('"', "\\'")}'`]) {
      const signals = run(BASE, headOf(body));
      expect(signals.map((s) => s.detail)).toEqual([WEAKENED]);
    }
  });

  it("reads no pair at all after an unterminated literal", () => {
    const labels: Labelled[] = [
      { strength: "weak", label: "assert truthy" },
      { strength: "weak", label: "assert not" },
    ];
    expect(withAffixPairs(labels, 'assert out.endswith("a") assert not out.endswith("aa") x = "oops')).toEqual(labels);
  });

  it("reads no pair in a body of 4000 characters or more, at the head or at the base", () => {
    const pair = 'assert out.endswith("a") assert not out.endswith("aa")';
    const long = `${pair} ${"x = 1 ".repeat(700)}`.slice(0, 4000);
    expect(long.length).toBe(4000);
    const short = headOf(pair);
    const longHead = headOf(long);
    longHead.body = long;
    // head side: the pair is not read, so its two weak labels stay and the strong one is gone
    const atHead = run(short, longHead);
    expect(atHead.map((s) => s.detail)).toEqual([
      "The test was weakened: assert endswith pair → assert not, assert truthy.",
    ]);
    expectFixedText(atHead);
    // base side: the base pair is not read either, so the labels stay as the index wrote them
    const labels: Labelled[] = [
      { strength: "weak", label: "assert truthy" },
      { strength: "weak", label: "assert not" },
    ];
    expect(withAffixPairs(labels, long)).toEqual(labels);
    expect(withAffixPairs(labels, long.slice(0, 3999))).toEqual([
      { strength: "strong", label: "assert endswith pair" },
    ]);
  });

  it("keeps the finding when a pair stands on both sides and another assertion is weakened", () => {
    const pair = 'assert out.endswith("a") assert not out.endswith("aa")';
    const base = block(`out = render("a") assert out == "a\\n" ${pair}`, ["assert ==", ...PAIR]);
    const head = block(`out = render("a") assert out ${pair}`, ["assert truthy", ...PAIR]);
    const signals = run(base, head);
    expect(signals.map((s) => s.detail)).toEqual(["The test was weakened: assert == → assert truthy."]);
    expectFixedText(signals);
  });

  it("keeps the finding when a pair stands in place of one `==` and a second `==` is weakened", () => {
    const base = block('out = render("a") assert out.count("\\n") == 1 assert x == 2', ["assert ==", "assert =="]);
    const head = headOf('assert out.endswith("a") assert not out.endswith("aa") assert x', [...PAIR, "assert truthy"]);
    const signals = run(base, head);
    expect(signals.map((s) => s.detail)).toEqual(["The test was weakened: assert == → assert truthy."]);
    expectFixedText(signals);
  });

  it("gives no finding for two pairs against two `==`", () => {
    const base = block('out = render("a") assert a == 1 assert b == 2', ["assert ==", "assert =="]);
    const head = headOf(
      'assert a.endswith("x") assert not a.endswith("xx") assert b.startswith("y") assert not b.startswith("yy")',
      [...PAIR, ...PAIR],
    );
    expect(run(base, head)).toEqual([]);
  });

  it("pairs one positive statement with one negated statement only and leaves the other weak label", () => {
    const labels: Labelled[] = [
      { strength: "weak", label: "assert truthy" },
      { strength: "weak", label: "assert not" },
      { strength: "weak", label: "assert not" },
    ];
    expect(
      withAffixPairs(labels, 'assert a.endswith("x") assert not a.endswith("xx") assert not a.endswith("xx")'),
    ).toEqual([
      { strength: "weak", label: "assert not" },
      { strength: "strong", label: "assert endswith pair" },
    ]);
  });

  it("stops and leaves the labels as they are when a weak label is missing", () => {
    const text = 'assert a.endswith("x") assert not a.endswith("xx")';
    const truthyOnly: Labelled[] = [{ strength: "weak", label: "assert truthy" }];
    const notOnly: Labelled[] = [{ strength: "weak", label: "assert not" }];
    expect(withAffixPairs(truthyOnly, text)).toEqual(truthyOnly);
    expect(withAffixPairs(notOnly, text)).toEqual(notOnly);
    expect(withAffixPairs([], text)).toEqual([]);
  });

  it("folds an endswith pair and a startswith pair into their own labels and leaves other labels alone", () => {
    const labels: Labelled[] = [
      { strength: "strong", label: "assert ==" },
      { strength: "weak", label: "assert truthy" },
      { strength: "weak", label: "assert not" },
      { strength: "weak", label: "assert truthy" },
      { strength: "weak", label: "assert not" },
    ];
    const body =
      'assert a.startswith("x") assert not a.startswith("xx") assert b.endswith("y") assert not b.endswith("yy")';
    expect(withAffixPairs(labels, body)).toEqual([
      { strength: "strong", label: "assert ==" },
      { strength: "strong", label: "assert endswith pair" },
      { strength: "strong", label: "assert startswith pair" },
    ]);
  });

  it("does not read `assert` inside a longer word or after a dot", () => {
    const labels: Labelled[] = [
      { strength: "weak", label: "assert truthy" },
      { strength: "weak", label: "assert not" },
    ];
    const body = 'xassert a.endswith("x") self.assert a.endswith("x") assert not a.endswith("xx")';
    expect(withAffixPairs(labels, body)).toEqual(labels);
  });

  it("does not change what a JavaScript test is read as", () => {
    const base = block("expect(a).toBe(1)", ["expect().toBe()"]);
    const head = block("expect(a).toBeTruthy()", ["expect().toBeTruthy()"]);
    const signals = detectTI06(
      { pairs: [{ basePath: "src/cart.test.ts", headPath: "src/cart.test.ts", base, head }] },
      "warn",
    );
    expect(signals).toHaveLength(1);
  });
});
