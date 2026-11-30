import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import type { Report } from "../src/report.js";
import { evaluateCoverageRules } from "../src/testConfig/coverageRules.js";
import { readCoverageConfig, readCoverageFile } from "../src/testConfig/readCoverage.js";
import { MAX_COVERAGE_ENTRY_CHARS } from "../src/testConfig/readCoverageIni.js";
import {
  ROOT_COVERAGE_FILES,
  rootCoverageFilesBySide,
  rootCoverageNotRunTrigger,
} from "../src/testConfig/rootCoverage.js";
import { planTestSourceReads, selectTestSourcePaths, type TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-614 (N1.9). TI09 compares coverage.py's effective settings, built from the five root coverage.py files of each
// side. These build-owned tests cover the readers' `setsAny`, the section choice of `.coveragerc.toml`, which root files
// exist on each side, the did-not-run trigger, the read plan's tiers, the source selection, the winners' text, nested
// files, and the cases of the round-1 and round-2 findings. Every report is validated with `expectValidReport`.

const REPO_ROOT = "/home/runner/work/demo/demo";
const UNAVAILABLE = "TEST_INTEGRITY_INDEX_UNAVAILABLE";
const HEAD_LOST = "(config) could no longer be compared at head";

type Mode = "block" | "warn";
type File = { path: string; text: string };

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

function addedDiff(path: string, text: string): string {
  if (text === "") {
    return `${[`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..e69de29"].join("\n")}\n`;
  }
  const added = linesOf(text).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222", "--- /dev/null"];
  lines.push(`+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added);
  return `${lines.join("\n")}\n`;
}

function deletedDiff(path: string, text: string): string {
  const removed = linesOf(text).map((line) => `-${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "deleted file mode 100644", "index 1111111..0000000"];
  lines.push(`--- a/${path}`, "+++ /dev/null", `@@ -1,${removed.length} +0,0 @@`, ...removed);
  return `${lines.join("\n")}\n`;
}

function modifiedDiff(path: string, base: string, head: string): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

function renamedDiff(from: string, to: string): string {
  return `${[`diff --git a/${from} b/${to}`, "similarity index 100%", `rename from ${from}`, `rename to ${to}`].join("\n")}\n`;
}

const sides = (base: File[], head: File[]): TestSources => ({
  base: { files: base, dropped: [] },
  head: { files: head, dropped: [] },
});

function run(
  diff: string,
  repoFiles: string[],
  sources: TestSources,
  mode: Mode = "block",
  extra: { baseGitattributes?: string } = {},
): Report {
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [...repoFiles, "src/cart.ts"].sort(),
    testIntegrityMode: { input: mode },
    testSources: sources,
    ...extra,
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");
const messages = (report: Report, code: string) => report.messages.filter((m) => String(m.code) === code);
const unavailableText = (report: Report) =>
  messages(report, UNAVAILABLE)
    .map((m) => m.text)
    .join(" ");

const entry = (status: DiffFile["status"], path: string, oldPath: string = path): DiffFile => ({
  path,
  oldPath,
  status,
  addedLines: [],
});

const PYPROJECT_90: File = { path: "pyproject.toml", text: "[tool.coverage.report]\nfail_under = 90\n" };

describe("the readers report whether a file sets anything (setsAny)", () => {
  const sets = (kind: Parameters<typeof readCoverageFile>[0], text: string): boolean | string => {
    const outcome = readCoverageFile(kind, text);
    return "refused" in outcome ? outcome.refused : outcome.setsAny;
  };

  it("INI: an option on the list counts, a misspelt one does not", () => {
    expect(sets("setup-cfg", "[coverage:run]\nomit = x\n")).toBe(true);
    expect(sets("setup-cfg", "[coverage:report]\nfail_under = 90\n")).toBe(true);
    expect(sets("setup-cfg", "[coverage:run]\nomitt = x\n")).toBe(false);
    expect(sets("tox-ini", "[coverage:html]\ndirectory = out\n")).toBe(true);
    expect(sets("tox-ini", "[tox]\nenvlist = py312\n")).toBe(false);
  });

  it("INI: [paths] counts with an entry and not when empty; an option name is folded to lower case", () => {
    expect(sets("setup-cfg", "[coverage:paths]\nsource = src/\n")).toBe(true);
    expect(sets("setup-cfg", "[coverage:paths]\n")).toBe(false);
    expect(sets("setup-cfg", "[coverage:run]\nOMIT = x\n")).toBe(true);
    expect(sets("coveragerc", "[paths]\nsource = src/\n")).toBe(true);
  });

  it("INI: [DEFAULT] reaches an existing section and not a missing one", () => {
    expect(sets("setup-cfg", "[DEFAULT]\nbranch = true\n\n[coverage:run]\nomitt = x\n")).toBe(true);
    expect(sets("setup-cfg", "[DEFAULT]\nbranch = true\n\n[metadata]\nname = a\n")).toBe(false);
  });

  it("INI: a shared file counts only through its [coverage:*] sections, a .coveragerc through [run] too", () => {
    expect(sets("setup-cfg", "[run]\nomit = x\n")).toBe(false);
    expect(sets("coveragerc", "[run]\nomit = x\n")).toBe(true);
    expect(sets("coveragerc", "[coverage:run]\nomit = x\n")).toBe(true);
  });

  it("TOML: a key on the list counts; TOML keys are not folded; [tool.coverage.paths] counts with a key", () => {
    expect(sets("pyproject", "[tool.coverage.run]\nbranch = true\n")).toBe(true);
    expect(sets("pyproject", "[tool.coverage.run]\nBranch = true\n")).toBe(false);
    expect(sets("pyproject", "[tool.coverage.report]\nfail_under = 90\n")).toBe(true);
    expect(sets("pyproject", '[tool.coverage.paths]\nsource = ["src"]\n')).toBe(true);
    expect(sets("pyproject", "[tool.coverage.paths]\n")).toBe(false);
    expect(sets("pyproject", '[project]\nname = "demo"\n')).toBe(false);
    expect(sets("pyproject", "[tool.coverage.html]\ndirectory = 'out'\n")).toBe(true);
  });

  it("TOML: an implicit table (only a deeper header) is not a real table and sets nothing", () => {
    expect(sets("pyproject", "[tool.coverage.run.plugins]\nbranch = true\n")).toBe(false);
  });

  it("readCoverageConfig keeps its result shape: settings only, no setsAny", () => {
    const outcome = readCoverageConfig("coveragerc", "[run]\nomit = x\n");
    expect(Object.keys(outcome)).toEqual(["settings"]);
  });
});

describe("a .coveragerc.toml chooses each section by key presence", () => {
  const failUnderOf = (text: string): unknown => {
    const outcome = readCoverageFile("coveragerc-toml", text);
    if ("refused" in outcome) return outcome.refused;
    const value = outcome.settings.report?.get("fail_under")?.value;
    return value?.syntax === "toml" && value.value.type === "number" ? value.value.value : null;
  };

  it("[tool.coverage.report] wins over [report]", () => {
    expect(failUnderOf("[report]\nfail_under = 60\n\n[tool.coverage.report]\nfail_under = 90\n")).toBe(90);
    expect(failUnderOf("[report]\nfail_under = 60\n")).toBe(60);
  });

  it("an implicit tool.coverage.run still wins over [run], and reads as absent", () => {
    const outcome = readCoverageFile("coveragerc-toml", '[tool.coverage.run.sub]\nx = 1\n\n[run]\nomit = ["a"]\n');
    expect("settings" in outcome && outcome.settings.run).toBeNull();
  });

  it("a chosen value that is not a table reads as absent; a pyproject never reads a top-level [report]", () => {
    const outcome = readCoverageFile("coveragerc-toml", "[tool.coverage]\nrun = 1\n\n[run]\nomit = []\n");
    expect("settings" in outcome && outcome.settings.run).toBeNull();
    const pyproject = readCoverageFile("pyproject", "[report]\nfail_under = 60\n");
    expect("settings" in pyproject && pyproject.settings.report).toBeNull();
  });
});

describe("rootCoverageFilesBySide", () => {
  const list = (diff: DiffFile[], repoFiles: string[]) => rootCoverageFilesBySide(diff, repoFiles);

  it("is null when the diff touches no root coverage.py file, nested paths included", () => {
    expect(list([entry("modified", "pkg/setup.cfg")], ["setup.cfg"])).toBeNull();
    expect(list([entry("modified", "src/cart.ts")], ["pyproject.toml"])).toBeNull();
  });

  it("modified: both sides hold the listed root files, in coverage.py's order", () => {
    expect(list([entry("modified", "tox.ini")], ["tox.ini", "pyproject.toml", ".coveragerc", "src/a.ts"])).toEqual({
      base: [".coveragerc", "tox.ini", "pyproject.toml"],
      head: [".coveragerc", "tox.ini", "pyproject.toml"],
    });
  });

  it("added: the file is not at base; deleted: it is at base only", () => {
    expect(list([entry("added", ".coveragerc")], [".coveragerc", "setup.cfg"])).toEqual({
      base: ["setup.cfg"],
      head: [".coveragerc", "setup.cfg"],
    });
    expect(list([entry("deleted", ".coveragerc")], ["setup.cfg"])).toEqual({
      base: [".coveragerc", "setup.cfg"],
      head: ["setup.cfg"],
    });
  });

  it("renamed in and out of the root, and between two root names", () => {
    expect(list([entry("renamed", ".coveragerc", "pkg/.coveragerc")], [".coveragerc"])).toEqual({
      base: [],
      head: [".coveragerc"],
    });
    expect(list([entry("renamed", "pkg/.coveragerc", ".coveragerc")], ["pkg/.coveragerc"])).toEqual({
      base: [".coveragerc"],
      head: [],
    });
    expect(list([entry("renamed", "tox.ini", "setup.cfg")], ["tox.ini"])).toEqual({
      base: ["setup.cfg"],
      head: ["tox.ini"],
    });
  });

  it("a root file the diff touches but the list does not show is at head (and at base when modified)", () => {
    expect(list([entry("modified", "pyproject.toml")], ["src/cart.ts"])).toEqual({
      base: ["pyproject.toml"],
      head: ["pyproject.toml"],
    });
    expect(list([entry("added", "setup.cfg")], [])).toEqual({ base: [], head: ["setup.cfg"] });
    expect(list([entry("deleted", "tox.ini")], [])).toEqual({ base: ["tox.ini"], head: [] });
  });
});

describe("rootCoverageNotRunTrigger", () => {
  it("is true for a deleted root file, each of the five names, and false for a nested one", () => {
    for (const name of ROOT_COVERAGE_FILES) {
      expect(rootCoverageNotRunTrigger([entry("deleted", name)]), `deleted ${name}`).toBe(true);
      expect(rootCoverageNotRunTrigger([entry("deleted", `pkg/${name}`)]), `deleted pkg/${name}`).toBe(false);
    }
  });

  it("is true for a root file renamed away, false for one renamed in (but .coveragerc.toml)", () => {
    for (const name of ROOT_COVERAGE_FILES) {
      expect(rootCoverageNotRunTrigger([entry("renamed", `pkg/${name}`, name)]), `${name} away`).toBe(true);
      expect(rootCoverageNotRunTrigger([entry("renamed", name, `pkg/${name}`)]), `${name} in`).toBe(
        name === ".coveragerc.toml",
      );
    }
  });

  it("is true for an added .coveragerc.toml only; a renamed between two root names leaves one", () => {
    for (const name of ROOT_COVERAGE_FILES) {
      expect(rootCoverageNotRunTrigger([entry("added", name)]), `added ${name}`).toBe(name === ".coveragerc.toml");
      expect(rootCoverageNotRunTrigger([entry("modified", name)]), `modified ${name}`).toBe(false);
    }
    expect(rootCoverageNotRunTrigger([entry("renamed", "tox.ini", "setup.cfg")])).toBe(true);
    expect(rootCoverageNotRunTrigger([entry("added", "pkg/.coveragerc.toml")])).toBe(false);
  });
});

describe("planTestSourceReads tiers", () => {
  const limits = { files: 200, fileBytes: 1000, totalBytes: 1_000_000 };
  const blob = { type: "blob", size: 10 };

  it("keeps a root file in the first tier while 200 modified test files fill the cap", () => {
    const tests = Array.from({ length: 200 }, (_, i) => `a${String(i).padStart(3, "0")}.test.ts`);
    const paths = [...tests, "tox.ini"];
    const objects = new Map(paths.map((path) => [path, blob]));
    const flat = planTestSourceReads(paths, objects, limits, new Set(tests));
    expect(flat.dropped.map((d) => d.path)).toEqual(["tox.ini"]);
    const tiered = planTestSourceReads(paths, objects, limits, [new Set(["tox.ini"]), new Set(tests)]);
    expect(tiered.read).toContain("tox.ini");
    expect(tiered.dropped).toHaveLength(1);
    expect(tiered.dropped[0]?.reason).toBe("over-file-cap");
    expect(tiered.dropped[0]?.path.endsWith(".test.ts")).toBe(true);
  });

  it("a single set behaves as before", () => {
    const paths = ["b.test.ts", "a.test.ts", "c.test.ts"];
    const objects = new Map(paths.map((path) => [path, blob]));
    const one = planTestSourceReads(paths, objects, { ...limits, files: 1 }, new Set(["c.test.ts"]));
    expect(one.read).toEqual(["c.test.ts"]);
    expect(planTestSourceReads(paths, objects, { ...limits, files: 1 }, [new Set(["c.test.ts"])]).read).toEqual([
      "c.test.ts",
    ]);
    expect(planTestSourceReads(paths, objects, { ...limits, files: 1 }).read).toEqual(["a.test.ts"]);
  });
});

describe("selectTestSourcePaths with and without repoFiles", () => {
  const diff = [entry("modified", "tox.ini")];

  it("without repoFiles the result is the touched test and test-config files only", () => {
    expect(selectTestSourcePaths(diff)).toEqual({ base: ["tox.ini"], head: ["tox.ini"] });
  });

  it("with repoFiles the root coverage.py files of each side join, touched or not; .coveragerc.toml enters this way only", () => {
    const files = ["pyproject.toml", ".coveragerc.toml", "pkg/.coveragerc.toml", "tox.ini"];
    expect(selectTestSourcePaths(diff, files)).toEqual({
      base: [".coveragerc.toml", "pyproject.toml", "tox.ini"],
      head: [".coveragerc.toml", "pyproject.toml", "tox.ini"],
    });
    expect(selectTestSourcePaths([entry("modified", "src/a.ts")], files)).toEqual({ base: [], head: [] });
  });
});

describe("through check(): the winners", () => {
  it("the same winner keeps CORE-405's detail byte for byte", () => {
    const base = '[tool.coverage.run]\nomit = ["tests/*"]\n';
    const head = '[tool.coverage.run]\nomit = ["tests/*", "src/billing/*"]\n';
    const signals = ti09(
      run(
        modifiedDiff("pyproject.toml", base, head),
        ["pyproject.toml"],
        sides([{ path: "pyproject.toml", text: base }], [{ path: "pyproject.toml", text: head }]),
      ),
    );
    const baseRead = readCoverageConfig("pyproject", base);
    const headRead = readCoverageConfig("pyproject", head);
    if (!("settings" in baseRead) || !("settings" in headRead)) throw new Error("the fixture texts are readable");
    const expected = evaluateCoverageRules(baseRead.settings, headRead.settings, "block");
    expect(expected).toHaveLength(1);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.detail).toBe(expected[0]?.detail);
    expect(signals[0]?.path).toBe("pyproject.toml");
  });

  it("different winners append the sentence naming both files, a defaults side as no config file", () => {
    const coveragerc: File = { path: ".coveragerc", text: "" };
    const report = run(
      addedDiff(".coveragerc", ""),
      [".coveragerc", "pyproject.toml"],
      sides([PYPROJECT_90], [PYPROJECT_90, coveragerc]),
    );
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.detail).toContain("coverage.py reads .coveragerc at head and read pyproject.toml at base.");
    const gone = ti09(run(deletedDiff("pyproject.toml", PYPROJECT_90.text), [], sides([PYPROJECT_90], [])));
    expect(gone).toHaveLength(1);
    expect(gone[0]?.detail).toContain(
      "coverage.py reads no config file (its defaults) at head and read pyproject.toml at base.",
    );
  });
});

describe("nested coverage.py files are compared file by file", () => {
  it("a nested pkg/.coveragerc and pkg/setup.cfg keep the per-file comparison", () => {
    const base = "[run]\nomit = tests/*\n";
    const head = "[run]\nomit = tests/*, src/billing/*\n";
    const rc = ti09(
      run(
        modifiedDiff("pkg/.coveragerc", base, head),
        ["pkg/.coveragerc"],
        sides([{ path: "pkg/.coveragerc", text: base }], [{ path: "pkg/.coveragerc", text: head }]),
      ),
    );
    expect(rc).toHaveLength(1);
    expect(rc[0]?.path).toBe("pkg/.coveragerc");
    expect(rc[0]?.detail).toContain("omit widened");
    expect(rc[0]?.detail).not.toContain("coverage.py reads");
    const cfgBase = "[coverage:run]\nomit = tests/*\n";
    const cfgHead = "[coverage:run]\nomit = tests/*, src/billing/*\n";
    const cfg = ti09(
      run(
        modifiedDiff("pkg/setup.cfg", cfgBase, cfgHead),
        ["pkg/setup.cfg"],
        sides([{ path: "pkg/setup.cfg", text: cfgBase }], [{ path: "pkg/setup.cfg", text: cfgHead }]),
      ),
    );
    expect(cfg).toHaveLength(1);
    expect(cfg[0]?.path).toBe("pkg/setup.cfg");
    expect(cfg[0]?.detail).toContain("omit widened");
  });

  it("the nested shadow warn stays", () => {
    const text = "[run]\nomit = tests/*\n";
    const signals = ti09(
      run(
        addedDiff("pkg/.coveragerc", text),
        ["pkg/.coveragerc", "pkg/setup.cfg"],
        sides([], [{ path: "pkg/.coveragerc", text }]),
      ),
    );
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.detail).toContain("coverage.py now reads only the added .coveragerc");
  });
});

describe("a modified root pyproject.toml in neither source list", () => {
  it("gives the base warn and names it missing", () => {
    const report = run(
      modifiedDiff("pyproject.toml", "[project]\nname = 'a'\n", "[project]\nname = 'b'\n"),
      ["pyproject.toml"],
      sides([], []),
    );
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.detail).toContain("cannot be compared");
    expect(unavailableText(report)).toContain("pyproject.toml");
    expect(unavailableText(report)).toContain("missing");
  });
});

describe("G1-1 and G2-5: a vendored root file still counts for which file coverage.py reads", () => {
  const vendored = ".coveragerc linguist-vendored\n";
  const baseToml = '[project]\nname = "demo"\n\n[tool.coverage.report]\nfail_under = 90\n';
  const headToml = '[project]\nname = "demo2"\n\n[tool.coverage.report]\nfail_under = 90\n';
  const toml = (text: string): File => ({ path: "pyproject.toml", text });

  it("an added vendored .coveragerc beside a modified pyproject.toml blocks at .coveragerc, and the skipped message leaves it out, as TI09 read it", () => {
    const diff = addedDiff(".coveragerc", "") + modifiedDiff("pyproject.toml", baseToml, headToml);
    const sources = sides([toml(baseToml)], [toml(headToml), { path: ".coveragerc", text: "" }]);
    const report = run(diff, [".coveragerc", "pyproject.toml"], sources, "block", { baseGitattributes: vendored });
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.path).toBe(".coveragerc");
    expect(signals[0]?.detail).toContain("fail_under removed");
    expect(unavailableText(report)).not.toContain(".coveragerc");
    // The skipped message says no signal read the files it names; the effective comparison read .coveragerc, so it is
    // left out, and with no other vendored file there is no message at all.
    expect(messages(report, "TEST_INTEGRITY_VENDORED_SKIPPED")).toEqual([]);
    // core consults the files node-io reads: the whole parsed diff selects them.
    const parsed = [entry("added", ".coveragerc"), entry("modified", "pyproject.toml")];
    expect(selectTestSourcePaths(parsed, [".coveragerc", "pyproject.toml"])).toEqual({
      base: ["pyproject.toml"],
      head: [".coveragerc", "pyproject.toml"],
    });
  });

  it("a diff that touches only the vendored .coveragerc gives no effective comparison", () => {
    const report = run(
      addedDiff(".coveragerc", ""),
      [".coveragerc", "pyproject.toml"],
      sides([toml(baseToml)], [toml(baseToml), { path: ".coveragerc", text: "" }]),
      "block",
      { baseGitattributes: vendored },
    );
    expect(ti09(report)).toEqual([]);
    // No comparison ran, so nothing read .coveragerc: the skipped message still names it.
    const skipped = messages(report, "TEST_INTEGRITY_VENDORED_SKIPPED");
    expect(skipped).toHaveLength(1);
    expect(skipped[0]?.text).toContain("No test-integrity signal read `.coveragerc`");
  });

  it("an added vendored .coveragerc the reader refuses (a duplicated [run]) is still read, so the skipped message leaves it out", () => {
    const refusedRc = "[run]\nomit = a\n[run]\nomit = b\n";
    const report = run(
      addedDiff(".coveragerc", refusedRc) + modifiedDiff("pyproject.toml", baseToml, headToml),
      [".coveragerc", "pyproject.toml"],
      sides([toml(baseToml)], [toml(headToml), { path: ".coveragerc", text: refusedRc }]),
      "block",
      { baseGitattributes: vendored },
    );
    expectValidReport(report);
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.path).toBe(".coveragerc");
    expect(signals[0]?.detail).toContain("(config)");
    expect(unavailableText(report)).toContain(".coveragerc");
    expect(messages(report, "TEST_INTEGRITY_VENDORED_SKIPPED")).toEqual([]);
  });

  it("a vendored setup.cfg after a .coveragerc that wins is not read by the scan, so the skipped message still names it", () => {
    const rc = "[report]\nfail_under = 90\n";
    const cfg = "[coverage:report]\nfail_under = 80\n";
    const cfgHead = "[coverage:report]\nfail_under = 70\n";
    const report = run(
      modifiedDiff(".coveragerc", rc, rc + "\n") + modifiedDiff("setup.cfg", cfg, cfgHead),
      [".coveragerc", "setup.cfg"],
      sides(
        [
          { path: ".coveragerc", text: rc },
          { path: "setup.cfg", text: cfg },
        ],
        [
          { path: ".coveragerc", text: `${rc}\n` },
          { path: "setup.cfg", text: cfgHead },
        ],
      ),
      "block",
      { baseGitattributes: "setup.cfg linguist-vendored\n" },
    );
    expectValidReport(report);
    expect(ti09(report)).toEqual([]);
    const skipped = messages(report, "TEST_INTEGRITY_VENDORED_SKIPPED");
    expect(skipped).toHaveLength(1);
    expect(skipped[0]?.text).toContain("No test-integrity signal read `setup.cfg`");
  });
});

describe("G1-2: a touched root file the list does not show", () => {
  it("a lowered fail_under in a root pyproject.toml missing from the file list still blocks: the diff puts it at both sides", () => {
    const base = "[tool.coverage.report]\nfail_under = 90\n";
    const head = "[tool.coverage.report]\nfail_under = 60\n";
    const report = run(
      modifiedDiff("pyproject.toml", base, head),
      [],
      sides([{ path: "pyproject.toml", text: base }], [{ path: "pyproject.toml", text: head }]),
    );
    expectValidReport(report);
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.path).toBe("pyproject.toml");
    expect(signals[0]?.detail).toContain("fail_under lowered");
  });
});

describe("G2-4: a listed root file the sources lack on both sides", () => {
  it("is read as missing on both sides, one warn that the settings cannot be compared, never a block (the CLI now takes root names from HEAD)", () => {
    const base = '[project]\nname = "a"\n\n[tool.coverage.report]\nfail_under = 90\n';
    const head = '[project]\nname = "b"\n\n[tool.coverage.report]\nfail_under = 90\n';
    const sources: TestSources = {
      base: { files: [{ path: "pyproject.toml", text: base }], dropped: [{ path: ".coveragerc", reason: "missing" }] },
      head: { files: [{ path: "pyproject.toml", text: head }], dropped: [{ path: ".coveragerc", reason: "missing" }] },
    };
    const report = run(modifiedDiff("pyproject.toml", base, head), [".coveragerc", "pyproject.toml"], sources);
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.path).toBe(".coveragerc");
    expect(signals[0]?.detail).toContain("cannot be compared");
    expect(signals.filter((s) => s.detail.startsWith("(config) could no longer"))).toEqual([]);
    expect(unavailableText(report)).toContain(".coveragerc");
    expect(unavailableText(report)).toContain("missing");
    expect(report.verdict).not.toBe("fail");
  });
});

describe("G1-3 and G2-1: the did-not-run line", () => {
  const noBase = (head: File[]): TestSources => ({
    base: { unavailable: "no merge base" },
    head: { files: head, dropped: [] },
  });
  const notRun = (report: Report) => messages(report, UNAVAILABLE).filter((m) => m.text.includes("TI09 did not run:"));

  it("a deleted root setup.cfg with coverage settings, and a root pyproject.toml renamed away, say TI09 did not run, an error", () => {
    const setup = "[coverage:report]\nfail_under = 90\n";
    const cases = [
      run(deletedDiff("setup.cfg", setup), [], noBase([])),
      run(
        renamedDiff("pyproject.toml", "pkg/pyproject.toml"),
        ["pkg/pyproject.toml"],
        noBase([{ path: "pkg/pyproject.toml", text: PYPROJECT_90.text }]),
      ),
    ];
    for (const report of cases) {
      const found = notRun(report);
      expect(found).toHaveLength(1);
      expect(found[0]?.level).toBe("error");
    }
  });

  it("a modified root pyproject.toml, a modified root tox.ini, an added root setup.cfg and a modified nested setup.cfg stay silent", () => {
    const cases: { name: string; diff: string; repoFiles: string[]; head: File[] }[] = [
      {
        name: "modified pyproject.toml",
        diff: modifiedDiff("pyproject.toml", "[project]\nname = 'a'\n", "[project]\nname = 'b'\n"),
        repoFiles: ["pyproject.toml"],
        head: [],
      },
      {
        name: "modified tox.ini",
        diff: modifiedDiff("tox.ini", "[tox]\nenvlist = a\n", "[tox]\nenvlist = b\n"),
        repoFiles: ["tox.ini"],
        head: [],
      },
      {
        name: "added setup.cfg",
        diff: addedDiff("setup.cfg", "[metadata]\nname = a\n"),
        repoFiles: ["setup.cfg"],
        head: [],
      },
      {
        name: "modified nested setup.cfg",
        diff: modifiedDiff("pkg/setup.cfg", "[metadata]\nname = a\n", "[metadata]\nname = b\n"),
        repoFiles: ["pkg/setup.cfg"],
        head: [],
      },
    ];
    for (const { name, diff, repoFiles, head } of cases) {
      const report = run(diff, repoFiles, noBase(head));
      expect(notRun(report), `${name}: no did-not-run text`).toEqual([]);
      expect(ti09(report), `${name}: no TI09 signal`).toEqual([]);
    }
  });
});

describe("G1-5: one (config) per path", () => {
  it("a base the coverage reader refuses but the pytest reader reads, with an invalid head, gives one head-lost block and no cannot-be-compared", () => {
    const longEntry = "a".repeat(MAX_COVERAGE_ENTRY_CHARS + 1);
    const base = `[tool.pytest.ini_options]\ntestpaths = ["tests"]\n\n[tool.coverage.run]\nomit = ["${longEntry}"]\n`;
    const head = "[project\nname = 'a'\n";
    expect(readCoverageFile("pyproject", base)).toEqual({ refused: "too-large" });
    const report = run(
      modifiedDiff("pyproject.toml", base, head),
      ["pyproject.toml"],
      sides([{ path: "pyproject.toml", text: base }], [{ path: "pyproject.toml", text: head }]),
    );
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.path).toBe("pyproject.toml");
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail.startsWith(HEAD_LOST)).toBe(true);
    expect(signals.filter((s) => s.detail.includes("cannot be compared:"))).toEqual([]);
  });
});

describe("G1-6: the base side that cannot be built", () => {
  it("both sides unbuilt: one warn at .coveragerc, cannot be compared, no head-lost", () => {
    const twice = "[run]\nomit = tests/*\n\n[run]\nomit = tests/*\n";
    const text: File = { path: ".coveragerc", text: twice };
    const signals = ti09(run(modifiedDiff(".coveragerc", twice, twice), [".coveragerc"], sides([text], [text])));
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.path).toBe(".coveragerc");
    expect(signals[0]?.detail).toContain("cannot be compared");
    expect(signals.filter((s) => s.detail.startsWith("(config) could no longer"))).toEqual([]);
  });

  it("the base warn is at the base stop file when no root file is used at head", () => {
    const twice = "[run]\nomit = tests/*\n\n[run]\nomit = tests/*\n";
    const refused = ti09(run(deletedDiff(".coveragerc", twice), [], sides([{ path: ".coveragerc", text: twice }], [])));
    expect(refused).toHaveLength(1);
    expect(refused[0]?.severity).toBe("warn");
    expect(refused[0]?.path).toBe(".coveragerc");
    expect(refused[0]?.detail).toContain("cannot be compared");

    const setup = "[coverage:report]\nfail_under = 90\n";
    const capped = ti09(
      run(deletedDiff("setup.cfg", setup), [], {
        base: { files: [], dropped: [{ path: "setup.cfg", reason: "over-total-cap" }] },
        head: { files: [], dropped: [] },
      }),
    );
    expect(capped).toHaveLength(1);
    expect(capped[0]?.severity).toBe("warn");
    expect(capped[0]?.path).toBe("setup.cfg");
    expect(capped[0]?.detail).toContain("setup.cfg");
  });
});
