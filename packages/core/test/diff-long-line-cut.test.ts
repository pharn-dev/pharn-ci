import { describe, expect, it } from "vitest";
import { createUnifiedDiffReader, parseUnifiedDiff } from "../src/diff/unified.js";
import { lineCutSignalFiles, textCutSignalFiles } from "../src/signals/signalFiles.js";
import { detectTI01 } from "../src/signals/ti01.js";
import { definesTests } from "../src/testFiles.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-406: a kept line that lost a character other than a space, a tab or a carriage return to the 400-character cap
// marks its file `textLineCut`; `textTruncated` keeps meaning the 5000-line bound. Every long line and every marker is
// built at run time from parts, so no source line here is long and none holds a literal marker a signal detects.

const keepText = () => true;
const IT = ["i", "t("].join("");
const PAD = " ".repeat(420);
/**
 * The token a padded test-file line that must be named carries past character 400 (F7: a long added line of a code file
 * marks it only when the line holds a token its signals react to): a focus call, built from parts.
 */
const FOCUS = ["it", ".on", "ly(", '"x", () => {});'].join("");

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

/** A diff that deletes `path`, whose removed lines are `removed`. */
function deletion(path: string, removed: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "deleted file mode 100644", "index 3333333..0000000"];
  const marks = [`--- a/${path}`, "+++ /dev/null", `@@ -1,${removed.length} +0,0 @@`];
  return `${[...head, ...marks, ...removed.map((l) => `-${l}`)].join("\n")}\n`;
}

/** Both entry points of the parser, which must agree. */
function parseBoth(text: string) {
  const viaText = parseUnifiedDiff(text, { keepText });
  const reader = createUnifiedDiffReader({ keepText });
  for (const line of text.split("\n")) reader.push(line);
  const viaReader = reader.finish();
  expect(viaReader).toEqual(viaText);
  return viaText;
}

const fileOf = (text: string, path: string) => {
  const found = parseBoth(text).find((f) => f.path === path);
  expect(found, path).toBeDefined();
  return found as NonNullable<typeof found>;
};

describe("the parser marks a long-line cut", () => {
  it("an added line of 401 characters whose last character is a letter marks textLineCut, and not textTruncated", () => {
    const file = fileOf(modified("src/a.ts", ["a".repeat(401)]), "src/a.ts");
    expect(file.textLineCut).toBe(true);
    expect("textTruncated" in file).toBe(false);
  });

  it("a line of exactly 400 characters does not", () => {
    const file = fileOf(modified("src/a.ts", ["a".repeat(400)]), "src/a.ts");
    expect("textLineCut" in file).toBe(false);
  });

  it("a line padded past 400 with spaces, with tabs or with a carriage return does not", () => {
    for (const tail of [" ".repeat(450), "\t".repeat(450), " \t\r".repeat(150)]) {
      const file = fileOf(modified("src/a.ts", [`a${"b".repeat(399)}${tail}`]), "src/a.ts");
      expect("textLineCut" in file, JSON.stringify(tail.slice(0, 3))).toBe(false);
    }
  });

  it("a removed line over 400 with a letter past 400 marks it", () => {
    const file = fileOf(deletion("src/a.ts", [`a${PAD}b`]), "src/a.ts");
    expect(file.textLineCut).toBe(true);
    expect("textTruncated" in file).toBe(false);
  });

  it("a file keepText does not select never carries it", () => {
    const text = modified("src/a.ts", ["a".repeat(500)]);
    const files = parseUnifiedDiff(text, { keepText: () => false });
    expect(files).toHaveLength(1);
    expect("textLineCut" in (files[0] ?? {})).toBe(false);
  });

  it("a file cut past 5000 lines is textTruncated and not textLineCut", () => {
    const lines = Array.from({ length: 5001 }, (_, i) => `const v${i} = ${i};`);
    const file = fileOf(modified("src/a.ts", lines), "src/a.ts");
    expect(file.textTruncated).toBe(true);
    expect("textLineCut" in file).toBe(false);
  });
});

describe("the files a cut names", () => {
  const diff = [
    modified("src/focus.test.ts", [`${PAD}${FOCUS}`]),
    modified("test/fixtures/data.json", ["x".repeat(500)]),
    modified("src/spaces.test.ts", [`const a = 1;${PAD}`]),
    deletion("src/gone.test.ts", [`${PAD}x`]),
    modified(
      "src/big.test.ts",
      Array.from({ length: 5001 }, (_, i) => `const v${i} = ${i};`),
    ),
  ].join("");

  it("textCutSignalFiles names a cut test file and a file cut past 5000 lines; lineCutSignalFiles only the long-line one", () => {
    const parsed = parseUnifiedDiff(diff, { keepText });
    expect(textCutSignalFiles(parsed)).toEqual(["src/big.test.ts", "src/focus.test.ts"]);
    expect(lineCutSignalFiles(parsed)).toEqual(["src/focus.test.ts"]);
  });

  it("a cut JSON file under test/fixtures and a deleted cut test file are named by neither", () => {
    const parsed = parseUnifiedDiff(diff, { keepText });
    expect(parsed.find((f) => f.path === "test/fixtures/data.json")?.textLineCut).toBe(true);
    expect(parsed.find((f) => f.path === "src/gone.test.ts")?.textLineCut).toBe(true);
    for (const names of [textCutSignalFiles(parsed), lineCutSignalFiles(parsed)]) {
      expect(names).not.toContain("test/fixtures/data.json");
      expect(names).not.toContain("src/gone.test.ts");
      expect(names).not.toContain("src/spaces.test.ts");
    }
  });

  it("a config renamed away from .pharn/ci.yml with a long line is named, as TI14 reads it through its old path", () => {
    const renamed = [
      "diff --git a/.pharn/ci.yml b/config/ci.yml",
      "similarity index 90%",
      "rename from .pharn/ci.yml",
      "rename to config/ci.yml",
      "--- a/.pharn/ci.yml",
      "+++ b/config/ci.yml",
      "@@ -2,0 +3,1 @@",
      `+  exclude: ["dist/**",${PAD}"gen/**"]`,
    ].join("\n");
    const parsed = parseUnifiedDiff(`${renamed}\n`, { keepText });
    expect(parsed[0]?.textLineCut).toBe(true);
    expect(textCutSignalFiles(parsed)).toEqual(["config/ci.yml"]);
    expect(lineCutSignalFiles(parsed)).toEqual(["config/ci.yml"]);
  });
});

describe("the report text", () => {
  const run = (diffText: string, paths: string[]) => {
    const report = check({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
      repoRoot: "/home/runner/work/demo/demo",
      threshold: null,
      repoFiles: [...paths, "src/app.ts"],
      testIntegrityMode: { input: "block" },
      diff: { text: diffText },
    });
    expectValidReport(report);
    return report;
  };

  it("a long-line cut names the 400-character cap; a cut past 5000 lines keeps the old sentence", () => {
    const lineCut = run(modified("src/focus.test.ts", [`${PAD}${FOCUS}`]), ["src/focus.test.ts"]);
    const text = lineCut.messages.find((m) => m.code === "TEST_INTEGRITY_TEXT_TRUNCATED")?.text ?? "";
    expect(text).toContain("400 characters");
    expect(text).toContain("the first 5000 changed lines of a file and the first 400 characters of a line");

    const lines = Array.from({ length: 5001 }, (_, i) => `const v${i} = ${i};`);
    const many = run(modified("src/big.test.ts", lines), ["src/big.test.ts"]);
    const old = many.messages.find((m) => m.code === "TEST_INTEGRITY_TEXT_TRUNCATED")?.text ?? "";
    expect(old).toContain("test integrity reads the first 5000 changed lines of a file, so a weakened test past them");
    expect(old).not.toContain("400 characters");
  });
});

describe("TI01 on a deleted test file cut only at a long line (CORE-406, G1-3)", () => {
  const body = (path: string, tail: string) => deletion(path, ["const helper = 1;", `${PAD}${tail}`]);
  const call = `${IT}"gone", () => {});`;

  it("the parse marks the file, leaves textTruncated absent, and keeps no line that defines tests", () => {
    const file = fileOf(body("src/gone.test.ts", call), "src/gone.test.ts");
    expect(file.textLineCut).toBe(true);
    expect("textTruncated" in file).toBe(false);
    const kept = (file.hunks ?? []).flatMap((hunk) => hunk.removed.map((l) => l.text));
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.some((text) => definesTests(text))).toBe(false);
  });

  it("detectTI01 gives one block signal for the file, which fails without the cutCode edit", () => {
    const parsed = parseBoth(body("src/gone.test.ts", call));
    const signals = detectTI01(parsed, "block").filter((s) => s.id === "TI01");
    expect(signals).toHaveLength(1);
    expect(signals[0]?.path).toBe("src/gone.test.ts");
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toBe(
      "Test file deleted; the diff text was cut or not read, so it cannot be confirmed to hold no tests.",
    );
  });

  it("check() gives one block TI01 for the file and no TEST_INTEGRITY_TEXT_TRUNCATED message", () => {
    const report = check({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
      repoRoot: "/home/runner/work/demo/demo",
      threshold: null,
      repoFiles: ["src/app.ts"],
      testIntegrityMode: { input: "block" },
      diff: { text: body("src/gone.test.ts", call) },
    });
    expectValidReport(report);
    const ti01 = report.testIntegrity.signals.filter((s) => s.id === "TI01");
    expect(ti01).toHaveLength(1);
    expect(ti01[0]?.path).toBe("src/gone.test.ts");
    expect(ti01[0]?.severity).toBe("block");
    expect(report.messages.filter((m) => m.code === "TEST_INTEGRITY_TEXT_TRUNCATED")).toEqual([]);
  });

  it("the same deletion padded only with spaces after the code gives no textLineCut and no TI01", () => {
    const text = deletion("src/gone.test.ts", ["const helper = 1;", `const a = 1;${PAD}`]);
    const file = fileOf(text, "src/gone.test.ts");
    expect("textLineCut" in file).toBe(false);
    expect(detectTI01(parseBoth(text), "block").filter((s) => s.id === "TI01")).toEqual([]);
  });

  it("a deleted data file under test/fixtures with a long line carries textLineCut and gives no TI01", () => {
    const text = deletion("test/fixtures/gone.json", ["{", "x".repeat(500), "}"]);
    const file = fileOf(text, "test/fixtures/gone.json");
    expect(file.textLineCut).toBe(true);
    expect(detectTI01(parseBoth(text), "block").filter((s) => s.id === "TI01")).toEqual([]);
  });
});
