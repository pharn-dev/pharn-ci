import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIXTURES } from "./helpers.js";

// ti17-assert-forms, AC-11. Reads docs/THREAT-MODEL.md as text; nothing the build adds is loaded. White space is folded
// to single spaces so a phrase wrapped over two lines still matches.

const ROOT = new URL("../", `file://${FIXTURES}`);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const fold = (text: string) => text.replace(/\s+/g, " ");

/** From the line that starts with `start` up to, not including, the next line for which `stop` holds. */
function sectionFrom(text: string, start: string, stop: (line: string) => boolean): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith(start));
  expect(at, `a line starts ${start}`).toBeGreaterThanOrEqual(0);
  let end = at + 1;
  while (end < lines.length && !stop(lines[end] as string)) end++;
  return lines.slice(at, end).join("\n");
}

describe("THREAT-MODEL item 44 says truthfully which openers the self-comparison scan skips", () => {
  it("AC-11: item 44 no longer says it skips an opener only inside a string key a read consumed, and says a self-comparison written as the second argument of another assertion call is not read", () => {
    const item44 = fold(sectionFrom(read("docs/THREAT-MODEL.md"), "44. **TI17", (l) => l.startsWith("45. ")));
    expect(item44, "the old skipped-opener sentence is gone").not.toContain(
      "it skips an opener only inside a string key a read consumed",
    );
    expect(item44, "item 44 names the second-argument miss").toContain("second argument");
    expect(item44.toLowerCase(), "item 44 says such a self-comparison is not read").toContain("not read");
  });
});
