import { describe, expect, it } from "vitest";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-9: the tail-scan token list is derived from the trigger
// tables the line-reading signals export for themselves, and from nothing else: every spelling of every table is in
// the list, and every list entry is a spelling of some table. The list is exported by its core module, not by
// packages/core/src/index.ts (index-exports.test.ts keeps the index to names the product imports). Every module is
// loaded inside the test body, so nothing the build changes runs while this file loads.

/**
 * The module the build creates. Named through a constant so the typecheck the `lint` gate runs does not resolve it
 * statically before it exists (TS2307); vitest resolves it from this file at run time.
 */
const TAIL_TRIGGERS_MODULE = "../src/signals/tailTriggers.js";

/** One trigger table as the signals export it (packages/core/src/signals/tailTriggers.ts, TailTriggerTable). */
interface Table {
  readonly files: string;
  readonly languages: readonly string[];
  readonly match: string;
  readonly foldCase: boolean;
  readonly spellings: readonly string[];
}

/** The ten exports, each a readonly TailTriggerTable[], with the module that exports it. */
async function signalTables(): Promise<[string, readonly Table[] | undefined][]> {
  const tables = (module: Record<string, unknown>, name: string) => module[name] as readonly Table[] | undefined;
  return [
    ["TI03_TAIL_TRIGGERS", tables(await import("../src/signals/testLines.js"), "TI03_TAIL_TRIGGERS")],
    ["TI03_EXIT_TAIL_TRIGGERS", tables(await import("../src/signals/ti03Exit.js"), "TI03_EXIT_TAIL_TRIGGERS")],
    ["TI04_TAIL_TRIGGERS", tables(await import("../src/signals/ti04.js"), "TI04_TAIL_TRIGGERS")],
    ["TI08_INLINE_TAIL_TRIGGERS", tables(await import("../src/signals/ti08.js"), "TI08_INLINE_TAIL_TRIGGERS")],
    ["TI13_TAIL_TRIGGERS", tables(await import("../src/signals/ti13.js"), "TI13_TAIL_TRIGGERS")],
    ["TI16_TAIL_TRIGGERS", tables(await import("../src/signals/ti16.js"), "TI16_TAIL_TRIGGERS")],
    [
      "SELF_COMPARISON_TAIL_TRIGGERS",
      tables(await import("../src/signals/selfComparison.js"), "SELF_COMPARISON_TAIL_TRIGGERS"),
    ],
    ["ALWAYS_TRUE_TAIL_TRIGGERS", tables(await import("../src/signals/alwaysTrue.js"), "ALWAYS_TRUE_TAIL_TRIGGERS")],
    ["WILDCARD_TAIL_TRIGGERS", tables(await import("../src/signals/wildcardExpected.js"), "WILDCARD_TAIL_TRIGGERS")],
    [
      "RUNNER_SHADOW_TAIL_TRIGGERS",
      tables(await import("../src/signals/runnerShadow.js"), "RUNNER_SHADOW_TAIL_TRIGGERS"),
    ],
  ];
}

describe("F7: the tail-scan token list comes from the signals' own trigger tables", () => {
  it("AC-9: every spelling of the ten exported trigger tables is in TAIL_SCAN_TOKENS, and every list entry comes from one of them", async () => {
    const triggers = (await import(TAIL_TRIGGERS_MODULE)) as Record<string, unknown>;
    const list = triggers.TAIL_SCAN_TOKENS as readonly string[] | undefined;
    expect(Array.isArray(list), "TAIL_SCAN_TOKENS is an exported array").toBe(true);

    const fromTables = new Set<string>();
    const languages = new Map<string, Set<string>>();
    for (const [name, tables] of await signalTables()) {
      expect(Array.isArray(tables), `${name} is an exported array`).toBe(true);
      expect(tables?.length ?? 0, `${name} holds at least one table`).toBeGreaterThan(0);
      const seen = new Set<string>();
      for (const table of tables ?? []) {
        expect(["test", "source", "both"], `${name}: files`).toContain(table.files);
        expect(["atoms", "substring"], `${name}: match`).toContain(table.match);
        expect(typeof table.foldCase, `${name}: foldCase`).toBe("boolean");
        expect(table.languages.length, `${name}: languages`).toBeGreaterThan(0);
        for (const language of table.languages) {
          expect(["jsts", "python", "go"], `${name}: language`).toContain(language);
          seen.add(language);
        }
        expect(table.spellings.length, `${name}: spellings`).toBeGreaterThan(0);
        for (const spelling of table.spellings) {
          expect(typeof spelling === "string" && spelling.length > 0, `${name}: ${JSON.stringify(spelling)}`).toBe(
            true,
          );
          fromTables.add(spelling);
        }
      }
      languages.set(name, seen);
    }
    // TI03's table covers the Go skip reader beside the JS/TS and Python ones.
    expect([...(languages.get("TI03_TAIL_TRIGGERS") ?? [])].sort()).toEqual(["go", "jsts", "python"]);

    const listed = new Set(list ?? []);
    const missing = [...fromTables].filter((spelling) => !listed.has(spelling));
    const extra = [...listed].filter((spelling) => !fromTables.has(spelling));
    expect(missing, "table spellings missing from TAIL_SCAN_TOKENS").toEqual([]);
    expect(extra, "TAIL_SCAN_TOKENS entries that come from no table").toEqual([]);
  });
});
