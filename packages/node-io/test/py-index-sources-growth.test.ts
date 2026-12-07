import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { measureGrowth } from "../../core/test/growth.js";
import { indexPythonTests } from "../src/pythonIndex.js";

// CORE-643: the source pass of the real interpreter grows linearly with the source text. A source of half the 512 KiB
// cap against one of a quarter of that, through indexPythonTests with a changed file. The work is in another process, so
// the clock is the wall clock; no ceiling is asserted. Each warm-up run is checked as parsed.

const PYTHON = (() => {
  const run = spawnSync("python3", ["-c", "import sys; print(sys.version_info >= (3, 9), sys.version.split()[0])"], {
    encoding: "utf8",
    timeout: 10_000,
  });
  const [ok, version] = (run.stdout ?? "").trim().split(" ");
  return { ok: run.status === 0 && ok === "True", version: version ?? "" };
})();

const CAP = 524_288;
const FULL = CAP / 2;
const QUARTER = FULL / 4;
const TEST = { path: "tests/test_a.py", text: "def test_a():\n    assert True\n" };

/** A source text of about `bytes` bytes: classes with members and imports, all top level, so the pass has real work. */
function source(bytes: number): string {
  const parts: string[] = [];
  let size = 0;
  for (let i = 0; size < bytes; i++) {
    const chunk = `import m${i}\nclass C${i}:\n    def one(self):\n        return ${i}\n    def two(self):\n        return 2\n`;
    parts.push(chunk);
    size += chunk.length;
  }
  return parts.join("");
}

function runner(bytes: number) {
  const changed = [{ path: "pkg/big.py", text: source(bytes) }];
  return async () => {
    const run = await indexPythonTests([TEST], {}, changed);
    if (!run.available) throw new Error(`the run gave no index: ${run.reason}`);
    return run.sources?.[0]?.result;
  };
}

describe("the source pass of the Python index", () => {
  it("grows linearly with the size of the source text", async () => {
    if (!PYTHON.ok)
      throw new Error(`this test needs python3 3.9 or newer on PATH and found ${PYTHON.version || "none"}`);
    const small = runner(QUARTER);
    const large = runner(FULL);
    expect((await small())?.parsed, "the small source is parsed").toBe(true);
    expect((await large())?.parsed, "the large source is parsed").toBe(true);
    const growth = await measureGrowth(small, large, { clock: "wall" });
    expect(growth.ratio, growth.detail).toBeLessThan(8);
  }, 300_000);
});
