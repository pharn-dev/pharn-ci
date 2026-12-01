import { describe, expect, it } from "vitest";
import { filterIsTotal } from "../src/signals/filterTotality.js";
import { readWorkflowFilters } from "../src/signals/workflowFilters.js";
import { fallbackTokens } from "../src/signals/workflowFilterTokens.js";

// CORE-622. The reader, the totality rule and the fallback tokenizer of TI11's path filter rule, driven directly. The
// characters a reader must refuse are built at run time and never written in this file.

const TAB = String.fromCharCode(0x09);
const CR = String.fromCharCode(0x0d);
const NEL = String.fromCharCode(0x85);
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const BOM = String.fromCharCode(0xfeff);

const wf = (lines: readonly string[]) => `${lines.join("\n")}\n`;

/** A workflow with `extra` lines under `pull_request:`. */
const under = (...extra: string[]) =>
  wf(["name: CI", "on:", "  pull_request:", ...extra, "jobs:", "  a:", "    runs-on: x"]);

describe("readWorkflowFilters: what it reads", () => {
  it("reads a block list with its key line, item lines and entries", () => {
    const filters = readWorkflowFilters(under("    paths-ignore:", "      - 'docs/**'", '      - "**"'));
    expect(filters?.pull_request).toEqual([
      { kind: "paths-ignore", keyLine: 4, itemLines: [5, 6], entries: ["docs/**", "**"] },
    ]);
    expect(filters?.pull_request_target).toEqual([]);
  });

  it("reads flow lists, scalars, quoted keys, trailing commas and both triggers", () => {
    const text = wf([
      "on:",
      "  pull_request:",
      "    'paths-ignore': [ 'a', \"b\" , ]",
      "  pull_request_target:",
      "    paths: src/**",
    ]);
    const filters = readWorkflowFilters(text);
    expect(filters?.pull_request[0]).toMatchObject({ kind: "paths-ignore", keyLine: 3, entries: ["a", "b", ""] });
    expect(filters?.pull_request_target[0]).toMatchObject({ kind: "paths", keyLine: 5, entries: ["src/**"] });
  });

  it("drops a null filter: a null scalar, or an empty value with no items", () => {
    for (const lines of [["    paths: ~"], ["    paths: null"], ["    paths:"]]) {
      expect(readWorkflowFilters(under(...lines))?.pull_request).toEqual([]);
    }
    expect(readWorkflowFilters(under("    paths: '~'"))?.pull_request[0]?.entries).toEqual(["~"]);
  });

  it("keeps a filter key repeated under one trigger as one filter each", () => {
    const filters = readWorkflowFilters(under("    paths-ignore: ['docs/**']", "    paths-ignore: ['**']"));
    expect(filters?.pull_request.map((f) => f.entries)).toEqual([["docs/**"], ["**"]]);
  });

  it("reads a leading byte order mark, and a CRLF workflow like an LF one", () => {
    const text = under("    paths-ignore:", "      - '**'");
    const lf = readWorkflowFilters(text);
    expect(readWorkflowFilters(`${BOM}${text}`)).toEqual(lf);
    expect(readWorkflowFilters(text.split("\n").join(`${CR}\n`))).toEqual(lf);
    expect(lf?.pull_request[0]?.itemLines).toEqual([5]);
  });

  it("reads the shapes of AC-11: an empty flow mapping, a one-line matrix include, quotes holding '' and a backslash-quote", () => {
    const text = wf([
      "name: CI",
      "on:",
      "  pull_request: {}",
      "  pull_request_target:",
      "    paths: ['!**']",
      "jobs:",
      "  unit:",
      "    strategy:",
      "      matrix:",
      "        include: [{ os: ubuntu-latest, node: 22 }]",
      "    steps:",
      "      - name: 'it''s done'",
      '      - name: "say \\"hi\\""',
      "      - run: if [ -f x ]; then echo a; fi",
      "      - run: pnpm test",
    ]);
    const filters = readWorkflowFilters(text);
    expect(filters).not.toBeNull();
    expect(filters?.pull_request).toEqual([]);
    expect(filters?.pull_request_target).toHaveLength(1);
  });

  it("does not read a filter-looking line inside a block scalar or outside on:", () => {
    const text = wf([
      "on:",
      "  pull_request:",
      "jobs:",
      "  a:",
      "    steps:",
      "      - run: |",
      "          paths-ignore: ['**']",
      "      # a comment",
      "    pull_request:",
      "      paths-ignore: ['**']",
    ]);
    expect(readWorkflowFilters(text)).toEqual({ pull_request: [], pull_request_target: [] });
  });

  it("skips comments: a column-0 comment, comments between items, and trailing comments; keeps a # inside quotes", () => {
    const text = wf([
      "name: CI",
      "# CI",
      "on:",
      "  pull_request:",
      "    paths-ignore: # why",
      "      - 'docs/**' # docs",
      "# between",
      "      - '**' # all",
    ]);
    const filters = readWorkflowFilters(text);
    expect(filters?.pull_request[0]).toMatchObject({ keyLine: 5, itemLines: [6, 8], entries: ["docs/**", "**"] });
    expect(readWorkflowFilters(under("    paths-ignore: '**' # all"))?.pull_request[0]?.entries).toEqual(["**"]);
    expect(readWorkflowFilters(under("    paths-ignore: ['**'] # skip"))?.pull_request[0]?.entries).toEqual(["**"]);
    expect(readWorkflowFilters(under("    paths-ignore: ['a #b', '**']"))?.pull_request[0]?.entries).toEqual([
      "a #b",
      "**",
    ]);
    expect(readWorkflowFilters(under("    paths-ignore: a#b"))?.pull_request[0]?.entries).toEqual(["a#b"]);
  });

  it("ignores spaces before a key's colon", () => {
    const plain = readWorkflowFilters(wf(["on:", "  pull_request_target:", "    paths-ignore: ['**']"]));
    const spaced = readWorkflowFilters(wf(["on :", "  pull_request_target :", "    paths-ignore : ['**']"]));
    const quoted = readWorkflowFilters(wf(["on:", "  pull_request_target:", "    'paths-ignore' : ['**']"]));
    expect(spaced).toEqual(plain);
    expect(quoted).toEqual(plain);
    expect(readWorkflowFilters(under("    paths : []"))?.pull_request[0]).toMatchObject({ kind: "paths", entries: [] });
  });
});

describe("readWorkflowFilters: what it refuses", () => {
  const refused: Array<[string, string]> = [
    ["a tab in indentation", wf(["name: CI", "on:", `${TAB}push:`])],
    ["an anchor", under("    env: &a")],
    ["an alias", under("    env: *a")],
    ["a merge key", wf(["name: CI", "<<: { a: b }"])],
    ["a tag", under("    env: !!str a")],
    ["a second document", `${under()}---\nname: two\n`],
    ["a root that is not a mapping", wf(["- name: CI", "  on:"])],
    ["an indent-0 line that is not a key", wf(["name: CI", "plain text"])],
    ["a flow list that never closes", wf(["name: CI", "a: [b, c"])],
    ["a quoted scalar that never closes", wf(["name: CI", "a: 'b"])],
    ["text after a closed quoted scalar", wf(["name: CI", "a: 'b' c"])],
    ["a continuation line at column 0", wf(["name: CI", "a: [b,", "c]"])],
    ["a lone CR", under(`    paths-ignore: a${CR}b`)],
    ["U+0085", under(`    paths-ignore: a${NEL}b`)],
    ["U+2028", under(`    paths-ignore: a${LS}b`)],
    ["U+2029", under(`    paths-ignore: a${PS}b`)],
    ["a double-quoted key holding a backslash", wf(["name: CI", '"a\\tb": c'])],
    ["a flow list under on: across lines", wf(["on:", "  push:", "    branches: [", "      main", "    ]"])],
    ["a flow mapping under on: across lines", wf(["on:", "  push: {", "    branches: [main]", "  }"])],
    ["a non-empty flow mapping as the value of on:", wf(["on: { push: {} }"])],
    ["a non-empty flow mapping as a trigger", wf(["on:", "  pull_request: { paths-ignore: ['**'] }"])],
    ["a filter value that is a mapping", under("    paths:", "      a: b")],
    ["a filter value that is a block scalar", under("    paths: |", "      src")],
    ["a nested list in a filter", under("    paths: [[a]]")],
    ["a mapping item in a filter list", under("    paths:", "      - a: b")],
    ["a line that is neither a key nor an item under on:", under("    ? paths-ignore")],
    ["an unquoted * value", under("    paths-ignore: **")],
    ["an unquoted ! item", under("    paths: [!src/**]")],
  ];
  for (const [label, text] of refused) {
    it(`gives null for ${label}`, () => {
      expect(readWorkflowFilters(text)).toBeNull();
    });
  }

  it("gives null for a lone CR at the very end of the text", () => {
    expect(readWorkflowFilters(`name: CI${CR}`)).toBeNull();
  });
});

describe("filterIsTotal", () => {
  const ignoreCases: Array<[string[], boolean]> = [
    [["**"], true],
    [["**/*"], true],
    [["**/**"], true],
    [["docs/**", "**"], true],
    [["**", "!src/**"], false],
    [["!src/**", "**"], true],
    [["/**"], false],
    [["*"], false],
    [["docs/**"], false],
    [["**/**/**"], false],
    [[], false],
    [[" ** ", ""], true],
  ];
  for (const [entries, expected] of ignoreCases) {
    it(`paths-ignore ${JSON.stringify(entries)} is ${expected ? "" : "not "}total`, () => {
      expect(filterIsTotal("paths-ignore", entries)).toBe(expected);
    });
  }
  const pathsCases: Array<[string[], boolean]> = [
    [[], true],
    [["!src/**"], true],
    [["!**"], true],
    [["!**", "src/**"], false],
    [["src/**", "!**"], true],
    [["src/**", "!**/*"], true],
    [["src/**"], false],
    [["**"], false],
  ];
  for (const [entries, expected] of pathsCases) {
    it(`paths ${JSON.stringify(entries)} is ${expected ? "" : "not "}total`, () => {
      expect(filterIsTotal("paths", entries)).toBe(expected);
    });
  }
});

describe("fallbackTokens", () => {
  it("splits on delimiters outside quotes and reports the delimiter after each token", () => {
    expect(fallbackTokens("    paths-ignore: ['a, b', '**']")).toEqual([
      { key: "paths-ignore", value: "", next: "[" },
      { key: null, value: "a, b", next: "," },
      { key: null, value: "**", next: "]" },
    ]);
  });

  it("splits `run: echo a,**` so the glob is its own token", () => {
    expect(fallbackTokens("      - run: echo a,**")).toEqual([
      { key: "run", value: "echo a", next: "," },
      { key: null, value: "**", next: null },
    ]);
  });

  it("returns for unclosed quotes and brackets and drops a trailing CR", () => {
    expect(() => fallbackTokens("a: 'b")).not.toThrow();
    expect(fallbackTokens("a: 'b").at(-1)?.value).toBe("b");
    expect(() => fallbackTokens("a: [b, {c")).not.toThrow();
    expect(fallbackTokens(`a: b${CR}`)).toEqual([{ key: "a", value: "b", next: null }]);
  });

  it("trims a key before its colon and honours '' and a backslash-quote inside quotes", () => {
    expect(fallbackTokens("paths : []")[0]).toEqual({ key: "paths", value: "", next: "[" });
    expect(fallbackTokens("'paths-ignore' : ['**']")[0]).toEqual({ key: "paths-ignore", value: "", next: "[" });
    expect(fallbackTokens("- 'it''s'")[0]?.value).toBe("it's");
    expect(fallbackTokens('- "say \\"hi\\""')[0]?.value).toBe('say "hi"');
  });

  it("strips a comment and consumes a leading dash or colon", () => {
    expect(fallbackTokens("- '**' # all")).toEqual([{ key: null, value: "**", next: null }]);
    expect(fallbackTokens(": ['**']")[1]?.value).toBe("**");
    expect(fallbackTokens("paths-ignore: # all")).toEqual([{ key: "paths-ignore", value: "", next: null }]);
  });

  it("finds a total glob token on every line AC-13 adds", () => {
    const lines = [
      "    branches: ['**']",
      "    tags: ['**']",
      "      - '**'",
      "      '**',",
      "  pull_request: { paths-ignore: ['**'] }",
      "on: { pull_request: { paths: ['src/**', '**/*'] } }",
      "          path: '**'",
      "      - run: echo a,**",
    ];
    for (const line of lines) {
      const tokens = fallbackTokens(line);
      expect(
        tokens.some((t) => ["**", "**/*", "**/**"].includes(t.value)),
        line,
      ).toBe(true);
    }
  });
});
