import { describe, expect, it } from "vitest";
import { parseTomlDocument } from "../src/dependencies/toml.js";
import { measureGrowth } from "./growth.js";

// A single-line literal string ends at the next quote on its line (CORE-585, D10). These cases pin the boundaries of
// the line-break check, and the growth case pins that a line of many such strings is read in linear time.

const value = (text: string, key: string) => {
  const entry = parseTomlDocument(text)?.root.entries.get(key);
  return entry?.type === "string" ? entry.value : undefined;
};

describe("single-line literal strings", () => {
  it("rejects a line break before the closing quote, no closing quote, and a closing quote only on a later line", () => {
    expect(parseTomlDocument("a = 'abc\n")).toBeNull();
    expect(parseTomlDocument("a = 'abc")).toBeNull();
    expect(parseTomlDocument("a = 'abc\nb = 1\nc = 'x'\n")).toBeNull();
  });

  it("reads a closed string followed by a later line that holds a quote", () => {
    const text = `a = 'one'\nb = "it's"\n`;
    expect(value(text, "a")).toBe("one");
    expect(value(text, "b")).toBe("it's");
  });

  it("reads an empty string, a string before a comment holding a quote, and a CRLF line", () => {
    expect(value("a = ''\n", "a")).toBe("");
    expect(value("a = 'x' # it's\n", "a")).toBe("x");
    expect(value("a = 'x'\r\n", "a")).toBe("x");
  });

  it("reads a line of many single-quoted strings in linear time", { timeout: 120_000 }, async () => {
    const line = (n: number) => `a = [${Array.from({ length: n }, () => "'x'").join(", ")}]\n`;
    const small = line(5000);
    const large = line(20000);
    const grown = await measureGrowth(
      () => parseTomlDocument(small),
      () => parseTomlDocument(large),
    );
    expect(grown.ratio).toBeLessThan(8);
  });
});
