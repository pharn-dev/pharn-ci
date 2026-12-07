import { describe, expect, it } from "vitest";
import { planPythonIndex, planPythonSources, pythonIndexStdin } from "../src/testIndex/pythonPlan.js";

// CORE-643: the plan of the changed source files has a budget of its own, and the stdin carries a source flag.

const file = (path: string, text = "x = 1\n") => ({ path, text });

describe("planPythonSources", () => {
  it("numbers the sent files from firstId on, in input order, flagged as sources", () => {
    const plan = planPythonSources([file("a.py"), file("b.py")], 3);
    expect(plan.entries).toEqual([
      { path: "a.py", id: 3 },
      { path: "b.py", id: 4 },
    ]);
    expect(plan.send).toEqual([
      { id: 3, text: "x = 1\n", source: true },
      { id: 4, text: "x = 1\n", source: true },
    ]);
  });

  it("refuses a lone carriage return as lone-cr and sends a CRLF text", () => {
    const plan = planPythonSources([file("a.py", "x = 1\ry = 2\n"), file("b.py", "x = 1\r\ny = 2\r\n")], 0);
    expect(plan.entries).toEqual([
      { path: "a.py", refused: "lone-cr" },
      { path: "b.py", id: 0 },
    ]);
  });

  it("refuses a file over 524288 bytes, the 201st file, and the file that takes the total past 16 MiB", () => {
    const big = "#".repeat(524_289);
    expect(planPythonSources([file("big.py", big)], 0).entries).toEqual([{ path: "big.py", refused: "too-large" }]);
    expect(planPythonSources([file("edge.py", "#".repeat(524_288))], 0).entries).toEqual([{ path: "edge.py", id: 0 }]);

    const many = Array.from({ length: 201 }, (_, i) => file(`f${i}.py`));
    const plan = planPythonSources(many, 0);
    expect(plan.send).toHaveLength(200);
    expect(plan.entries[200]).toEqual({ path: "f200.py", refused: "too-large" });

    const chunk = "#".repeat(524_288);
    const heavy = Array.from({ length: 34 }, (_, i) => file(`h${i}.py`, chunk));
    const total = planPythonSources([...heavy, file("small.py")], 0);
    expect(total.send).toHaveLength(32);
    expect(total.entries[32]).toEqual({ path: "h32.py", refused: "too-large" });
    // once tripped, every later file is refused, a small one included
    expect(total.entries[34]).toEqual({ path: "small.py", refused: "too-large" });
  });

  it("has a budget apart from the test files: sources never use test bytes, and tests never lose a slot to a source", () => {
    const chunk = "#".repeat(524_288);
    const tests = Array.from({ length: 32 }, (_, i) => file(`tests/t${i}.py`, chunk));
    expect(planPythonIndex(tests).send).toHaveLength(32);
    const sources = planPythonSources([file("pkg/a.py", chunk)], 32);
    expect(sources.send).toEqual([{ id: 32, text: chunk, source: true }]);
  });
});

describe("pythonIndexStdin", () => {
  it("writes a test item as {id, text} and a source item with the source flag", () => {
    const stdin = pythonIndexStdin([
      { id: 0, text: "t" },
      { id: 1, text: "s", source: true },
    ]);
    expect(stdin).toBe('[{"id":0,"text":"t"},{"id":1,"text":"s","source":true}]');
  });

  it("is today's shape for a test-only run", () => {
    expect(pythonIndexStdin(planPythonIndex([file("tests/a.py", "t")]).send)).toBe('[{"id":0,"text":"t"}]');
  });
});
