import { byCodeUnit } from "../text.js";
import { ALWAYS_TRUE_TAIL_TRIGGERS } from "./alwaysTrue.js";
import { RUNNER_SHADOW_TAIL_TRIGGERS } from "./runnerShadow.js";
import { SELF_COMPARISON_TAIL_TRIGGERS } from "./selfComparison.js";
import { TI03_TAIL_TRIGGERS } from "./testLines.js";
import { TI03_EXIT_TAIL_TRIGGERS } from "./ti03Exit.js";
import { TI04_TAIL_TRIGGERS } from "./ti04.js";
import { TI08_INLINE_TAIL_TRIGGERS } from "./ti08.js";
import { TI13_TAIL_TRIGGERS } from "./ti13.js";
import { TI16_TAIL_TRIGGERS } from "./ti16.js";
import { WILDCARD_TAIL_TRIGGERS } from "./wildcardExpected.js";

/**
 * The spellings the line-reading signals react to, as the diff reader's tail scan (`../diff/tailScan.ts`) reads them.
 *
 * The tables are the signals' own data: each signal module exports its table, built from the very constants its reader
 * matches, so no spelling is typed twice. `TAIL_SCAN_TOKENS` is exported here and not from `../index.ts`, since every
 * export of the index must be used by the product (index-exports.test.ts); a test reads it from this module.
 *
 * What keeps a reader and its table together is one test (tail-triggers-readers.test.ts), which feeds every spelling of
 * every table to its own reader and checks that the reader reacts, and that it does not when only the spelling is
 * replaced. The other direction is not checked: a spelling a reader matches inline, outside its table's constants, is
 * found by no test, and a padded marker in that spelling would not be seen past character 400. The review of a reader
 * change is the backstop (docs/LIMITS.md, section 8).
 */
export interface TailTriggerTable {
  /** The kind of file whose scanner reads the table: test files, source files that are not tests, or both. */
  readonly files: "test" | "source" | "both";
  readonly languages: readonly ("jsts" | "python" | "go")[];
  /**
   * `substring`: the exact code units anywhere, for a reader that finds the spelling with `indexOf`, `includes` or
   * `startsWith`. `atoms`: the spelling's atoms one after another with any blanks between them ignored, for a reader
   * that allows blanks, folds case or reads at word boundaries.
   */
  readonly match: "atoms" | "substring";
  /** Whether word atoms compare after ASCII lower-casing (an `atoms` table only). */
  readonly foldCase: boolean;
  readonly spellings: readonly string[];
}

/** Every signal's table, in a fixed order. */
export const TAIL_TRIGGER_TABLES: readonly TailTriggerTable[] = [
  ...TI03_TAIL_TRIGGERS,
  ...TI03_EXIT_TAIL_TRIGGERS,
  ...TI04_TAIL_TRIGGERS,
  ...TI08_INLINE_TAIL_TRIGGERS,
  ...TI13_TAIL_TRIGGERS,
  ...TI16_TAIL_TRIGGERS,
  ...SELF_COMPARISON_TAIL_TRIGGERS,
  ...ALWAYS_TRUE_TAIL_TRIGGERS,
  ...WILDCARD_TAIL_TRIGGERS,
  ...RUNNER_SHADOW_TAIL_TRIGGERS,
];

/** The distinct spellings of every table, sorted by code unit. */
export const TAIL_SCAN_TOKENS: readonly string[] = [
  ...new Set(TAIL_TRIGGER_TABLES.flatMap((table) => table.spellings)),
].sort(byCodeUnit);
