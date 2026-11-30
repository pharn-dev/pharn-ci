import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { isVendoredPath, parseVendoredAttributes } from "../src/gitattributes.js";
import { splitVendoredFiles } from "../src/signals/vendoredFiles.js";
import { measureGrowth } from "./growth.js";
import { fixture } from "./helpers.js";

// CORE-603: the reader of the merge base's root .gitattributes (linguist-vendored) and the split of the parsed diff.

const vendored = (text: string, path: string): boolean => isVendoredPath(parseVendoredAttributes(text), path);
const fixtureLine = (name: string, line: number): string => fixture(`vendored-marker/${name}`).split("\n")[line] ?? "";

const entry = (over: Partial<DiffFile> & { path: string }): DiffFile => ({
  oldPath: over.path,
  status: "modified",
  addedLines: [1],
  ...over,
});

describe("parseVendoredAttributes and isVendoredPath", () => {
  it("decides each pattern form and marker state of forms.txt", () => {
    const text = fixture("vendored-marker/forms.txt");
    expect(vendored(text, "src/a.js"), "exact path").toBe(true);
    expect(vendored(text, "other/src/a.js"), "a path with a slash is anchored").toBe(false);
    expect(vendored(text, "lib/b.js"), "dir/** with =true").toBe(true);
    expect(vendored(text, "lib"), "dir/** needs a path past the directory").toBe(false);
    expect(vendored(text, "x/y/c.js"), "**/name").toBe(true);
    expect(vendored(text, "x/dist/app.min.js"), "*.ext").toBe(true);
    expect(vendored(text, "deep/d.js"), "a bare name matches at any depth").toBe(true);
    expect(vendored(text, "e.js"), "=false is another value").toBe(false);
    expect(vendored(text, "f.js"), "unset").toBe(false);
    expect(vendored(text, "g.js"), "unspecified").toBe(false);
    expect(vendored(text, "i.js"), "a line that does not name the marker is ignored").toBe(false);
  });

  it("is case-sensitive", () => {
    expect(vendored("lib/** linguist-vendored\n", "LIB/a.js")).toBe(false);
  });

  it("skips comments and blank lines and reads CRLF and padded lines", () => {
    const text = "# lib/** linguist-vendored\r\n\r\n  \t lib/** \t linguist-vendored \t \r\n";
    expect(vendored(text, "lib/a.js")).toBe(true);
    expect(vendored("# lib/** linguist-vendored\n", "lib/a.js")).toBe(false);
  });

  it("the last matching line decides, as in git", () => {
    expect(vendored("lib/** linguist-vendored\nlib/b.js -linguist-vendored\n", "lib/b.js")).toBe(false);
    expect(vendored("lib/** linguist-vendored\nlib/b.js -linguist-vendored\n", "lib/c.js")).toBe(true);
    expect(vendored("lib/b.js -linguist-vendored\nlib/** linguist-vendored\n", "lib/b.js")).toBe(true);
  });

  it("a line takes the state of its last token that names the marker", () => {
    expect(vendored("lib/** -linguist-vendored linguist-vendored\n", "lib/a.js")).toBe(true);
    expect(vendored("lib/** linguist-vendored -linguist-vendored\n", "lib/a.js")).toBe(false);
  });

  it("grants nothing through a pattern it cannot interpret", () => {
    for (const pattern of [
      "lib/[x].js",
      "lib/?.js",
      '"lib/a.js"',
      "/lib/a.js",
      "lib/",
      "lib//a.js",
      "!lib/a.js",
      "lib/*/a.js",
      "a*b.js",
      "**/*.js",
    ]) {
      expect(vendored(`${pattern} linguist-vendored\n`, "lib/a.js"), pattern).toBe(false);
    }
  });

  it("an [attr] macro line that sets the marker grants nothing, and one that unsets it poisons the file", () => {
    expect(vendored("[attr]vend linguist-vendored\nlib/** vend\n", "lib/a.js")).toBe(false);
    expect(vendored("lib/** linguist-vendored\n[attr]vend -linguist-vendored\n", "lib/a.js")).toBe(false);
  });

  it("an uninterpretable unsetting line makes the reader exempt no path at all", () => {
    const text = fixture("vendored-marker/poisoned.txt");
    expect(vendored(text, "lib/b.js")).toBe(false);
    expect(vendored(fixtureLine("poisoned.txt", 0), "lib/b.js"), "the control line alone").toBe(true);
    for (const state of ["-linguist-vendored", "!linguist-vendored", "linguist-vendored=false"]) {
      expect(vendored(`lib/** linguist-vendored\nlib/[x].js ${state}\n`, "lib/b.js"), state).toBe(false);
    }
  });

  it("a token that names the marker with a prefix and a value is malformed: never set, and it poisons the file", () => {
    const control = fixtureLine("poisoned-prefixed-value.txt", 0);
    expect(vendored(control, "lib/b.js"), "control").toBe(true);
    for (const [index, label] of [
      [1, "-linguist-vendored=true"],
      [2, "!linguist-vendored=true"],
      [3, "on the vendoring line itself"],
    ] as const) {
      const text = `${control}\n${fixtureLine("poisoned-prefixed-value.txt", index)}\n`;
      expect(vendored(text, "lib/b.js"), label).toBe(false);
      expect(vendored(text, "lib/zz.js"), `${label}: no other path either`).toBe(false);
    }
    for (const token of ["-linguist-vendored=", "!linguist-vendored=false"]) {
      expect(vendored(`lib/** linguist-vendored\nsrc/q.js ${token}\n`, "lib/b.js"), token).toBe(false);
    }
    expect(vendored("lib/** linguist-vendored=\n", "lib/b.js"), "an empty value is another value").toBe(false);
  });

  it("this repository's .gitattributes marks the committed bundle vendored and nothing it should not", () => {
    const text = fixture("vendored-marker/this-repo.txt");
    expect(vendored(text, "packages/action/dist/index.js")).toBe(true);
    expect(vendored(text, "packages/core/src/check.ts")).toBe(false);
  });

  it("reads a 1 MiB input in linear time", () => {
    const line = "lib/[x].js linguist-generated linguist-vendored-not\n";
    const text = `${line.repeat(Math.ceil(1_048_576 / line.length))}lib/** linguist-vendored\n`;
    const started = Date.now();
    const attributes = parseVendoredAttributes(text);
    expect(isVendoredPath(attributes, "lib/a.js")).toBe(true);
    expect(Date.now() - started).toBeLessThan(2000);
  });
});

describe("splitVendoredFiles", () => {
  const attributes = "vendor/** linguist-vendored\n";

  it("returns the diff itself with no text, no rule or no exempt entry", () => {
    const diff = [entry({ path: "src/a.ts" })];
    expect(splitVendoredFiles(diff, undefined).signalDiff).toBe(diff);
    expect(splitVendoredFiles(diff, "# nothing\n").signalDiff).toBe(diff);
    expect(splitVendoredFiles(diff, attributes).signalDiff).toBe(diff);
    expect(splitVendoredFiles(diff, attributes).skipped).toEqual([]);
  });

  it("judges an added or modified entry by its path and a deleted one by its old path", () => {
    const diff = [
      entry({ path: "vendor/a.js", status: "added" }),
      entry({ path: "vendor/b.js" }),
      entry({ path: "vendor/c.js", status: "deleted", addedLines: [] }),
      entry({ path: "src/d.js" }),
    ];
    const { signalDiff, skipped } = splitVendoredFiles(diff, attributes);
    expect(signalDiff.map((f) => f.path)).toEqual(["src/d.js"]);
    expect(skipped).toEqual(["vendor/a.js", "vendor/b.js", "vendor/c.js"]);
  });

  it("exempts a renamed entry only when both paths are vendored", () => {
    const into = entry({ path: "vendor/n.js", oldPath: "src/n.js", status: "renamed" });
    const out = entry({ path: "src/m.js", oldPath: "vendor/m.js", status: "renamed" });
    const within = entry({ path: "vendor/y.js", oldPath: "vendor/x.js", status: "renamed" });
    const { signalDiff, skipped } = splitVendoredFiles([into, out, within], attributes);
    expect(signalDiff).toEqual([into, out]);
    expect(skipped).toEqual(["vendor/y.js"]);
  });

  it("names a vendored file only when a signal selects it by name, with no cap, sorted by code unit", () => {
    const names = [
      "vendor/g.js",
      "vendor/f.js",
      "vendor/e.ts",
      "vendor/d.py",
      "vendor/c.test.ts",
      "vendor/b.js",
      "vendor/a.js",
    ];
    const diff = [
      ...names.map((path) => entry({ path })),
      entry({ path: "vendor/logo.png", binary: true }),
      entry({ path: "vendor/notes.md" }),
    ];
    const { skipped, signalDiff } = splitVendoredFiles(diff, attributes);
    expect(signalDiff).toEqual([]);
    expect(skipped).toEqual([...names].sort());
  });

  it("names a vendored test-runner config that keepSignalFileText does not keep", () => {
    const configs = ["vendor/jest.config.json", "vendor/.mocharc.yml", "vendor/vitest.workspace.json"];
    const { skipped } = splitVendoredFiles(
      configs.map((path) => entry({ path })),
      attributes,
    );
    expect(skipped).toEqual([...configs].sort());
  });

  it("names a vendored snapshot file and a rename whose old path a signal reads", () => {
    const snap = entry({ path: "vendor/__snapshots__/a.txt" });
    const { skipped } = splitVendoredFiles([snap, entry({ path: "vendor/b.snap" })], attributes);
    expect(skipped).toEqual(["vendor/__snapshots__/a.txt", "vendor/b.snap"]);
  });

  it("passes the config path and repo root to the by-name selector", () => {
    const diff = [entry({ path: "vendor/ci.yml" })];
    expect(splitVendoredFiles(diff, attributes).skipped).toEqual([]);
    expect(splitVendoredFiles(diff, attributes, "vendor/ci.yml", "/repo").skipped).toEqual(["vendor/ci.yml"]);
    expect(splitVendoredFiles(diff, attributes, "/repo/vendor/ci.yml", "/repo").skipped).toEqual(["vendor/ci.yml"]);
    expect(splitVendoredFiles(diff, attributes, "/elsewhere/ci.yml", "/repo").skipped).toEqual([]);
  });
});

describe("git's line rules", () => {
  it("treats a carriage return as an attribute separator, so a CR-prefixed unset token unsets the marker", () => {
    expect(vendored(fixtureLine("git-line-rules.txt", 0), "lib/x.test.ts")).toBe(false);
  });

  it("grants nothing for a line git drops for an invalid attribute name", () => {
    expect(vendored(fixtureLine("git-line-rules.txt", 1), "lib/x.test.ts")).toBe(false);
  });

  it("keeps a valid companion attribute such as linguist-generated=false", () => {
    expect(vendored(fixtureLine("git-line-rules.txt", 2), "packages/action/dist/index.js")).toBe(true);
  });

  it("lets a dropped line that would unset the marker exempt no path", () => {
    const text = `${fixtureLine("git-line-rules.txt", 3)}\n${fixtureLine("git-line-rules.txt", 4)}\n`;
    expect(vendored(fixtureLine("git-line-rules.txt", 3), "gen/a.js")).toBe(true);
    expect(vendored(text, "gen/a.js")).toBe(false);
  });

  it("strips spaces, tabs and carriage returns around a line", () => {
    expect(vendored(" \t\r gen/** linguist-vendored \t\r \r\n", "gen/a.js")).toBe(true);
  });
});

describe("the reader runs in linear time", { timeout: 300_000 }, () => {
  it("parses a line padded with a long run of tabs", async () => {
    const line = (n: number) => `${"\t".repeat(n)}x\ngen/** linguist-vendored${"\t".repeat(n)}\n`;
    const small = line(25_000);
    const large = line(100_000);
    expect(vendored(small, "gen/a.js")).toBe(true);
    expect(vendored(large, "gen/a.js")).toBe(true);
    const growth = await measureGrowth(
      () => parseVendoredAttributes(small),
      () => parseVendoredAttributes(large),
    );
    expect(growth.ratio, growth.detail).toBeLessThan(8);
  });
});
