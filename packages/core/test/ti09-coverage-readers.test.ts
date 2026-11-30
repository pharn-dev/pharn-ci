import { describe, expect, it } from "vitest";
import { readFailUnder } from "../src/testConfig/failUnder.js";
import { type ListEntry, narrowedList, widenedList } from "../src/testConfig/listCompare.js";
import { isPySpace, pyIndent, pyRstrip, pyStrip } from "../src/testConfig/pyWhitespace.js";
import { readTestConfig } from "../src/testConfig/read.js";
import {
  type CoverageKind,
  type CoverageOutcome,
  type CoverageSection,
  type CoverageSettings,
  readCoverageConfig,
} from "../src/testConfig/readCoverage.js";
import { iniListEntries } from "../src/testConfig/readCoverageIni.js";

// CORE-405 (N1.1). The coverage.py readers, one case per rule of their design: the section choice of each flavor, the
// refusals, Python's whitespace (every special character is written as a \u escape), [DEFAULT], and the list compare.

const read = (kind: CoverageKind, text: string): CoverageOutcome => readCoverageConfig(kind, text);

function settings(kind: CoverageKind, text: string): CoverageSettings {
  const outcome = read(kind, text);
  if ("refused" in outcome) throw new Error(`refused: ${outcome.refused}`);
  return outcome.settings;
}

const iniText = (section: CoverageSection | null, option: string): string | undefined => {
  const value = section?.get(option)?.value;
  return value?.syntax === "ini" ? value.text : undefined;
};

const refusal = (kind: CoverageKind, text: string): string | null => {
  const outcome = read(kind, text);
  return "refused" in outcome ? outcome.refused : null;
};

/** The 29 code points of Python's `str.isspace()`. */
const PY_SPACE = [
  0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x1c, 0x1d, 0x1e, 0x1f, 0x20, 0x85, 0xa0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003,
  0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000,
];

describe("coverage.py readers: section choice", () => {
  it("a .coveragerc chooses [coverage:run] over [run] and ignores the other entirely", () => {
    const both = settings("coveragerc", "[run]\nsource = a\n[coverage:run]\nsource = b\n");
    expect(iniText(both.run, "source")).toBe("b");
    const plain = settings("coveragerc", "[run]\nsource = a\n[report]\nfail_under = 90\n");
    expect(iniText(plain.run, "source")).toBe("a");
    expect(iniText(plain.report, "fail_under")).toBe("90");
    const shadowed = settings("coveragerc", "[report]\nfail_under = 90\n[coverage:report]\nprecision = 2\n");
    expect(shadowed.report?.has("fail_under")).toBe(false);
    expect(iniText(shadowed.report, "precision")).toBe("2");
  });

  it("setup.cfg and tox.ini read only the coverage: sections", () => {
    for (const kind of ["setup-cfg", "tox-ini"] as const) {
      const out = settings(kind, "[run]\nsource = a\n[coverage:run]\nsource = b\n[coverage:report]\nfail_under = 5\n");
      expect(iniText(out.run, "source")).toBe("b");
      expect(iniText(out.report, "fail_under")).toBe("5");
      expect(settings(kind, "[run]\nsource = a\n").run).toBeNull();
    }
  });

  it("a header with trailing text names its section up to the last closing bracket", () => {
    expect(iniText(settings("setup-cfg", "[coverage:run]  # gate\nsource = a\n").run, "source")).toBe("a");
    expect(iniText(settings("setup-cfg", "[coverage:run] # [x]\nsource = a\n").run, "source")).toBeUndefined();
    expect(settings("coveragerc", "[run]] \nsource = a\n").run).toBeNull();
  });

  it("option names fold to lower case; lists split on commas and newlines; a value continues across blank and comment lines", () => {
    const out = settings("coveragerc", "[run]\nOMIT =\n    a/*, b/*\n\n    # not part of it\n    c/*\n");
    expect(iniListEntries(iniText(out.run, "omit") ?? "")).toEqual(["a/*", "b/*", "c/*"]);
    expect(out.run?.get("omit")?.line).toBe(2);
  });
});

describe("coverage.py readers: refusals", () => {
  it("refuses the text and an entry over the caps as too-large", () => {
    expect(refusal("coveragerc", `[run]\n# ${"x".repeat(524288)}\n`)).toBe("too-large");
    expect(refusal("coveragerc", `[run]\nomit = src/${"x".repeat(1021)}\n`)).toBe("too-large");
    expect(refusal("coveragerc", `[run]\nomit = src/${"x".repeat(1020)}\n`)).toBeNull();
    expect(refusal("pyproject", `[tool.coverage.run]\nsource = ["${"x".repeat(1025)}"]\n`)).toBe("too-large");
  });

  it("refuses a duplicate section, a duplicate option, a line with no delimiter, an empty name and a header []", () => {
    expect(refusal("coveragerc", "[run]\nomit = a\n[run]\nomit = b\n")).toBe("invalid-ini");
    expect(refusal("coveragerc", "[run]\nomit = a\nOMIT = b\n")).toBe("invalid-ini");
    expect(refusal("coveragerc", "[run]\nomit\n")).toBe("invalid-ini");
    expect(refusal("coveragerc", "[run]\n= x\n")).toBe("invalid-ini");
    expect(refusal("coveragerc", "[run]\n[]\n")).toBe("invalid-ini");
    expect(refusal("coveragerc", "omit = a\n[run]\n")).toBe("invalid-ini");
  });

  it("refuses an indented first option line on purpose, though configparser reads it", () => {
    expect(refusal("coveragerc", "[run]\n  omit = a\n")).toBe("invalid-ini");
    expect(refusal("coveragerc", "[run]\nomit = a\n  b\n")).toBeNull();
  });

  it("G2-4: a line before any header refuses the coverage side of setup.cfg and tox.ini, not the pytest reading", () => {
    const cases = [
      { kind: "setup-cfg", pytest: "[tool:pytest]", path: "setup.cfg" },
      { kind: "tox-ini", pytest: "[pytest]", path: "tox.ini" },
    ] as const;
    for (const { kind, pytest, path } of cases) {
      const text = `stray = 1\n${pytest}\naddopts = -q\n`;
      expect(refusal(kind, text), `${path}: coverage side`).toBe("invalid-ini");
      const pytestSide = readTestConfig(kind, path, text);
      expect("container" in pytestSide, `${path}: the pytest section is still read`).toBe(true);
    }
  });

  it("ignores duplicates and odd lines outside the coverage sections of setup.cfg and tox.ini", () => {
    for (const kind of ["setup-cfg", "tox-ini"] as const) {
      const text = "[metadata]\nname = a\n[metadata]\nname = b\nname = c\nnothing here\n[coverage:run]\nsource = a\n";
      expect(iniText(settings(kind, text).run, "source")).toBe("a");
      expect(refusal(kind, "[coverage:run]\nsource = a\n[coverage:run]\nsource = b\n")).toBe("invalid-ini");
    }
  });

  it("refuses a text that is not TOML as invalid-toml", () => {
    expect(refusal("pyproject", "[tool.coverage.run\nsource = 1\n")).toBe("invalid-toml");
  });
});

describe("coverage.py readers: [DEFAULT]", () => {
  it("merges under an existing chosen section, the section's own option winning, and gives nothing without one", () => {
    const text = "[DEFAULT]\nomit = src/billing/*\nsource = d\n[run]\nsource = r\n";
    const merged = settings("coveragerc", text);
    expect(iniText(merged.run, "omit")).toBe("src/billing/*");
    expect(iniText(merged.run, "source")).toBe("r");
    expect(merged.run?.get("omit")?.line).toBe(2);
    const alone = settings("coveragerc", "[DEFAULT]\nomit = a\n");
    expect(alone.run).toBeNull();
    expect(alone.report).toBeNull();
  });

  it("merges a repeated [DEFAULT] header and refuses an option repeated across its copies", () => {
    const merged = settings("setup-cfg", "[DEFAULT]\na = 1\n[x]\n[DEFAULT]\nomit = q\n[coverage:run]\nsource = s\n");
    expect(iniText(merged.run, "omit")).toBe("q");
    expect(refusal("setup-cfg", "[DEFAULT]\nomit = 1\n[DEFAULT]\nomit = 2\n")).toBe("invalid-ini");
  });
});

describe("coverage.py readers: TOML and the syntax each value carries", () => {
  it("reads the tool.coverage tables and tags each value with its reader's syntax", () => {
    const toml = settings("pyproject", '[tool.coverage.run]\nomit = ["a"]\n[tool.coverage.report]\nfail_under = 90\n');
    expect(toml.run?.get("omit")?.value.syntax).toBe("toml");
    expect(toml.report?.get("fail_under")?.line).toBe(4);
    expect(settings("pyproject", '[project]\nname = "x"\n')).toEqual({ run: null, report: null });
    expect(settings("pyproject", "[tool.coverage]\nrun.omit = []\n").run?.has("omit")).toBe(true);
    const ini = settings("coveragerc", "[run]\nomit = a\n");
    expect(ini.run?.get("omit")?.value.syntax).toBe("ini");
  });
});

describe("readFailUnder", () => {
  const ini = (text: string) => readFailUnder({ syntax: "ini", text });
  const str = (value: string) => readFailUnder({ syntax: "toml", value: { type: "string", value } });

  it("reads the forms Python's float() accepts", () => {
    expect(ini("90")).toBe(90);
    expect(ini(".9e2")).toBe(90);
    expect(ini("89.")).toBe(89);
    expect(ini("+1_000.5")).toBe(1000.5);
    expect(ini("1E2")).toBe(100);
    expect(ini("-5")).toBe(-5);
    expect(str("60")).toBe(60);
  });

  it("refuses everything else", () => {
    for (const text of ["", "-", ".", "1__0", "_1", "1_", "1e", "0x5A", "inf", "nan", "1e999", "٩٠", "9 0"]) {
      expect(ini(text), JSON.stringify(text)).toBeNull();
    }
    expect(str("٩٠")).toBeNull();
    expect(readFailUnder({ syntax: "toml", value: { type: "boolean", value: true } })).toBeNull();
    expect(readFailUnder({ syntax: "toml", value: { type: "opaque", text: "0x5A" } })).toBeNull();
    expect(readFailUnder({ syntax: "toml", value: { type: "number", value: 60 } })).toBe(60);
    expect(readFailUnder({ syntax: "toml", value: { type: "number", value: Number.POSITIVE_INFINITY } })).toBeNull();
  });

  it("G2-1: a value padded by U+001F and U+0085 reads as its number", () => {
    expect(ini("\u001f90\u0085")).toBe(90);
    expect(str("\u0085 60 \u001f")).toBe(60);
  });
});

describe("Python's whitespace (G2-1)", () => {
  it("pyStrip, pyRstrip and pyIndent cover the 29 code points of str.isspace() and not U+FEFF", () => {
    expect(PY_SPACE).toHaveLength(29);
    for (const code of PY_SPACE) {
      const ch = String.fromCharCode(code);
      expect(isPySpace(code), `U+${code.toString(16)}`).toBe(true);
      expect(pyStrip(`${ch}x${ch}`)).toBe("x");
      expect(pyRstrip(`${ch}x${ch}`)).toBe(`${ch}x`);
      expect(pyIndent(`${ch}x`)).toBe(1);
      expect(pyIndent(`${ch}${ch}`)).toBe(0);
    }
    expect(isPySpace(0xfeff)).toBe(false);
    expect(pyStrip("\uFEFFx")).toBe("\uFEFFx");
    expect(pyStrip("   ")).toBe("");
  });

  it("omit<U+001F> = src/billing/* reads the option omit", () => {
    const out = settings("coveragerc", "[run]\nomit\u001f = src/billing/*\n");
    expect(iniText(out.run, "omit")).toBe("src/billing/*");
  });

  it("a line <U+001F>[coverage:report] opens that section and hides [report] fail_under", () => {
    const out = settings("coveragerc", "[report]\nfail_under = 90\n[x]\n\u001f[coverage:report]\nprecision = 2\n");
    expect(out.report?.has("fail_under")).toBe(false);
    expect(iniText(out.report, "precision")).toBe("2");
  });

  it("a full-line comment led by U+0085 keeps the value open, and a continuation indented by U+001C joins it", () => {
    const out = settings("coveragerc", "[run]\nomit = a\n\u0085# x\n  b\n\u001cc\n");
    expect(iniListEntries(iniText(out.run, "omit") ?? "")).toEqual(["a", "b", "c"]);
  });

  it("a list entry padded by U+0085 and U+001F reads as the bare entry", () => {
    expect(iniListEntries("\u0085src/billing/*\u001f")).toEqual(["src/billing/*"]);
  });

  it("a byte order mark is not whitespace: it names the option, and led the first header it refuses the text", () => {
    const out = settings("coveragerc", "[run]\n\uFEFFomit = x\n");
    expect(out.run?.has("omit")).toBe(false);
    expect(out.run?.has("\uFEFFomit")).toBe(true);
    expect(refusal("coveragerc", "\uFEFF[run]\nomit = x\n")).toBe("invalid-ini");
  });
});

describe("list compare fast path", () => {
  const entry = (text: string): ListEntry => ({ opaque: false, isString: true, text });

  it("gives the results it gave before for equal, covered, gained and dropped entries", () => {
    expect(narrowedList([entry("src"), entry("lib")], [entry("src"), entry("lib")], "testpaths")).toBeNull();
    expect(narrowedList([entry("src"), entry("lib")], [entry("src")], "testpaths")).toBe("narrowed");
    expect(narrowedList([entry("src/a")], [entry("src")], "testpaths")).toBeNull();
    expect(widenedList([entry("tests/*")], [entry("tests/*")], "glob")).toBeNull();
    expect(widenedList([entry("tests/*")], [entry("tests/*"), entry("src/*")], "glob")).toBe("widened");
    expect(widenedList([], [entry("build/*")], "glob")).toBeNull();
    const a: ListEntry = { opaque: false, isString: false, text: "1" };
    expect(narrowedList([a], [entry("1")], "glob")).toBeNull();
    expect(narrowedList([a], [entry("2")], "glob")).toBe("narrowed");
  });
});
