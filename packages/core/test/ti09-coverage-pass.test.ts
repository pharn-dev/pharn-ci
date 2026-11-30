import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-405 (N1.1). The coverage pass of TI09 through check(): heads the sources dropped, [DEFAULT], Python whitespace,
// a shared file judged on both its pytest and its coverage settings, the shadow warning, the did-not-run path and a
// renamed .coveragerc. Every report is validated against the schema.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CODE = "TEST_INTEGRITY_INDEX_UNAVAILABLE";

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of `path` that replaces every base line by every head line. */
function modifiedDiff(path: string, base: string, head: string): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

function addedDiff(path: string, text: string): string {
  const added = linesOf(text).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222", "--- /dev/null"];
  lines.push(`+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added);
  return `${lines.join("\n")}\n`;
}

function renamedDiff(from: string, to: string): string {
  return `${[`diff --git a/${from} b/${to}`, "similarity index 100%", `rename from ${from}`, `rename to ${to}`].join("\n")}\n`;
}

function run(diff: string, sources: TestSources, repoFiles: string[], mode: "block" | "warn" = "block"): Report {
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [...repoFiles, "src/cart.ts"].sort(),
    testIntegrityMode: { input: mode },
    testSources: sources,
  });
  expectValidReport(report);
  return report;
}

const both = (path: string, base: string, head: string): TestSources => ({
  base: { files: [{ path, text: base }], dropped: [] },
  head: { files: [{ path, text: head }], dropped: [] },
});

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");
const messages = (report: Report, code: string) => report.messages.filter((m) => String(m.code) === code);

describe("TI09 coverage pass: a head the sources dropped", () => {
  const BASE = "[run]\nomit = tests/*\n";

  it("gives one (config) signal and names .coveragerc, whatever the drop reason (binary included)", () => {
    for (const reason of [
      "too-large",
      "over-file-cap",
      "over-total-cap",
      "binary",
      "unsafe-path",
      "missing",
    ] as const) {
      const sources: TestSources = {
        base: { files: [{ path: ".coveragerc", text: BASE }], dropped: [] },
        head: { files: [], dropped: [{ path: ".coveragerc", reason }] },
      };
      const report = run(modifiedDiff(".coveragerc", BASE, "[run]\nomit = tests/*, src/billing/*\n"), sources, [
        ".coveragerc",
      ]);
      const signals = ti09(report);
      expect(signals, `${reason}: one signal`).toHaveLength(1);
      expect(signals[0]?.severity, reason).toBe("block");
      expect(signals[0]?.detail, reason).toContain("(config) could no longer be compared at head");
      const text = messages(report, CODE)
        .map((m) => m.text)
        .join(" ");
      expect(text, `${reason}: names the file`).toContain(".coveragerc");
      expect(text, `${reason}: names the reason`).toContain(reason);
    }
  });

  it("does the same for a setup.cfg with only coverage sections, and once for a pyproject.toml with pytest and coverage tables", () => {
    const cfgBase = "[coverage:run]\nomit = tests/*\n";
    const cfg = run(
      modifiedDiff("setup.cfg", cfgBase, "[coverage:run]\nomit = tests/*, a\n"),
      {
        base: { files: [{ path: "setup.cfg", text: cfgBase }], dropped: [] },
        head: { files: [], dropped: [{ path: "setup.cfg", reason: "over-file-cap" }] },
      },
      ["setup.cfg"],
    );
    expect(ti09(cfg)).toHaveLength(1);
    expect(ti09(cfg)[0]?.detail).toContain("(config) could no longer be compared at head");

    const tomlBase = '[tool.pytest.ini_options]\naddopts = "-q"\n\n[tool.coverage.run]\nomit = ["tests/*"]\n';
    const toml = run(
      modifiedDiff("pyproject.toml", tomlBase, `${tomlBase}# more\n`),
      {
        base: { files: [{ path: "pyproject.toml", text: tomlBase }], dropped: [] },
        head: { files: [], dropped: [{ path: "pyproject.toml", reason: "too-large" }] },
      },
      ["pyproject.toml"],
    );
    expect(ti09(toml), "exactly one (config) signal").toHaveLength(1);
  });
});

describe("TI09 coverage pass: reading", () => {
  it("[DEFAULT] omit beside an existing [run] widens it", () => {
    const base = "[run]\nsource = src\n";
    const head = "[DEFAULT]\nomit = src/billing/*\n\n[run]\nsource = src\n";
    const signals = ti09(
      run(modifiedDiff(".coveragerc", base, head), both(".coveragerc", base, head), [".coveragerc"]),
    );
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toContain("[run] omit widened");
  });

  it("an option name padded by U+001F is still omit (Python whitespace)", () => {
    const base = "[run]\nsource = src\n";
    const head = "[run]\nsource = src\nomit\u001f = src/billing/*\n";
    const signals = ti09(
      run(modifiedDiff(".coveragerc", base, head), both(".coveragerc", base, head), [".coveragerc"]),
    );
    expect(signals).toHaveLength(1);
    expect(signals[0]?.detail).toContain("[run] omit widened");
  });

  it("a setup.cfg holding pytest and coverage settings is judged on both", () => {
    const base = "[tool:pytest]\ntestpaths = tests\n\n[coverage:run]\nomit = tests/*\n";
    const head = "[tool:pytest]\ntestpaths = tests/unit\n\n[coverage:run]\nomit = tests/*, src/billing/*\n";
    const details = ti09(run(modifiedDiff("setup.cfg", base, head), both("setup.cfg", base, head), ["setup.cfg"])).map(
      (s) => s.detail,
    );
    expect(details).toHaveLength(2);
    expect(details.some((d) => d.includes("testpaths narrowed"))).toBe(true);
    expect(details.some((d) => d.includes("[run] omit widened"))).toBe(true);
  });

  it("the finding shows the head line of the option and the compared values", () => {
    const base = "[run]\nsource = src, lib\n";
    const head = "[run]\n# keep\nsource = src\n";
    const signal = ti09(
      run(modifiedDiff(".coveragerc", base, head), both(".coveragerc", base, head), [".coveragerc"]),
    )[0];
    expect(signal?.line).toBe(3);
    expect(signal?.base).toBe('["src","lib"]');
    expect(signal?.head).toBe('["src"]');
  });
});

describe("TI09 coverage pass: the shadow warning", () => {
  it("an added .coveragerc beside both setup.cfg and tox.ini gives exactly one warn naming both", () => {
    const text = "[run]\nomit = tests/*\n";
    const report = run(
      addedDiff(".coveragerc", text),
      { base: { files: [], dropped: [] }, head: { files: [{ path: ".coveragerc", text }], dropped: [] } },
      [".coveragerc", "setup.cfg", "tox.ini"],
    );
    const signals = ti09(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.detail).toContain("setup.cfg and tox.ini");
    expect(signals[0]?.detail).toContain("coverage.py now reads only the added .coveragerc");
  });

  it("a sibling the diff adds does not count, and neither does one in another directory", () => {
    const text = "[run]\nomit = tests/*\n";
    const diff = addedDiff(".coveragerc", text) + addedDiff("setup.cfg", "[metadata]\nname = a\n");
    const sources: TestSources = {
      base: { files: [], dropped: [] },
      head: {
        files: [
          { path: ".coveragerc", text },
          { path: "setup.cfg", text: "[metadata]\nname = a\n" },
        ],
        dropped: [],
      },
    };
    expect(ti09(run(diff, sources, [".coveragerc", "setup.cfg", "pkg/tox.ini"]))).toEqual([]);
  });

  it("G2-5: on the did-not-run path the shadow warn stands beside the TI09 did-not-run error, and the verdict is fail", () => {
    const text = "[run]\nomit = tests/*\n";
    const report = run(
      addedDiff(".coveragerc", text),
      { base: { unavailable: "no merge base" }, head: { files: [{ path: ".coveragerc", text }], dropped: [] } },
      [".coveragerc", "setup.cfg"],
    );
    const signals = ti09(report);
    expect(signals, "exactly the shadow warn").toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    const unavailable = messages(report, CODE);
    expect(unavailable).toHaveLength(1);
    expect(unavailable[0]?.level).toBe("error");
    expect(unavailable[0]?.text).toContain("TI09 did not run:");
    expect(unavailable[0]?.text).toContain("so loosened test settings are not checked.");
    expect(report.verdict).toBe("fail");
  });
});

// CORE-614: a rename into or out of the root is a change of which root file coverage.py reads, so it is judged by the
// effective comparison of the five root files. Before it these two tests pinned the rename as a named limit (no
// signal); they now pin the SPEC's outcomes.
describe("TI09 coverage pass: a renamed .coveragerc", () => {
  it("a root .coveragerc with fail_under renamed to pkg/.coveragerc gives one block at .coveragerc, fail_under removed", () => {
    const text = "[report]\nfail_under = 90\n";
    const sources: TestSources = {
      base: { files: [{ path: ".coveragerc", text }], dropped: [] },
      head: { files: [{ path: "pkg/.coveragerc", text }], dropped: [] },
    };
    const signals = ti09(run(renamedDiff(".coveragerc", "pkg/.coveragerc"), sources, ["pkg/.coveragerc"]));
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.path).toBe(".coveragerc");
    expect(signals[0]?.detail).toContain("fail_under removed");
  });

  it("pkg/.coveragerc renamed to the root beside a tracked pyproject.toml absent from the sources gives one warn, cannot be compared, naming pyproject.toml", () => {
    const text = "[run]\nomit = tests/*\n";
    const sources: TestSources = {
      base: { files: [{ path: "pkg/.coveragerc", text }], dropped: [] },
      head: { files: [{ path: ".coveragerc", text }], dropped: [] },
    };
    const signals = ti09(
      run(renamedDiff("pkg/.coveragerc", ".coveragerc"), sources, [".coveragerc", "pyproject.toml"]),
    );
    expect(signals).toHaveLength(1);
    expect(signals[0]?.severity).toBe("warn");
    expect(signals[0]?.detail).toContain("cannot be compared");
    expect(signals[0]?.detail).toContain("pyproject.toml");
  });
});
