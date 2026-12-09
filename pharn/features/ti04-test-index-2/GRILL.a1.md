# GRILL — ti04-test-index-2 (round 3)

Plan: `pharn/features/ti04-test-index-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full · round: 3 (`grill-round.mjs current`: round 3, replan_from r2)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti04-test-index-2/PLAN.md:72"
  problem: "The claim that the time stays linear leaves out the name step. For a first argument that is not a string literal, nameFromArgument calls getText and then collapseWhitespace over the whole argument source, and only after that cuts the result to 500 code units. Nested focus calls such as fit(fit(fit(...payload...))) need no block arguments, and each level's argument holds every deeper level, so the cost is nesting depth times argument length. A probe this run (TypeScript 5.9.3, a 500 KB payload with whitespace, getText + /\\s+/ replace + 500-unit cut per call, iterative walk) took 136 ms at depth 10, 862 ms at depth 100 and 3,364 ms at depth 400 for one side. The parser overflowed its stack at depth 900, so the index refuses that as too-deep. That contradicts the SPEC Constraint 'the time stays linear in the file's length'. blockCall has the same pattern today, but only for nested calls that carry block arguments. Option: in focus.ts, cut the argument source to a fixed bound before collapsing it. The name then differs from the block index's only for a whitespace-heavy argument past the bound, and identically on both sides. Or state the bound and ask the human."
  evidence: "Recording the focus adds no parse and no second walk. It is one extra check per call expression in `walkTestFile`, and"
- id: G3-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:122"
  problem: "No planned test pins the fallback for an added JS/TS test file whose head the index refuses or the sources drop (it goes to unreadAdded), or for a run where touched.notRun is set. AC-10 covers only a compared file. If a build put such an added file into jsFocus with an empty head list, the file would give no TI04 and the line reader would never run for it, which is a fail-open against the SPEC's 'Never fail open' Constraint that no test would catch. Step 10 or an extra case should show that an added file with a refused or dropped head still gives the line reader's TI04 for an added it.only line."
  evidence: "path. It has an entry for a compared JS/TS file whose two sides indexed (`base.ok && head.ok`), and for an added"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:176"
  problem: "If the change also modifies a .py test file and no python3 is found, indexTouchedTestFiles returns notRun python-not-found before indexing anything (testPairs.ts, read this run). So jsFocus is absent, and every JS/TS test file of that change goes back to the line reader with its misses, even though its texts were read. The SPEC's list of unknown-index causes does not name this case, and step 11's residual wording ('a file with an unknown index') does not tell a reader that a Python file can cause it. In mode block the run still fails closed through TEST_INTEGRITY_INDEX_UNAVAILABLE, but in mode warn the old evasions work again. LIMITS should name the case."
  evidence: "- a file with an unknown index keeps the line reader's misses: the start of a line, the removed-line excuse, the"
- id: G3-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti04-test-index-2/PLAN.md:70"
  problem: "The signal line comes from TypeScript's line map, which counts a lone CR, U+2028 and U+2029 as line breaks, while git and the diff reader count LF only. A probe this run gave TypeScript line 4 against git line 2 for a fit( call after a block comment holding U+2028 and a lone CR. So on the indexed path, a HEAD text with such a character before the focus puts TI04 at a later line than the file shows. The finding still fires, so nothing fails open. TI03's pair pass already compares index lines with diff lines the same way. Neither the plan nor step 11 says this. Name it in LIMITS, or ask the human whether the line should be mapped to LF lines."
  evidence: "The line is `lineOf(C.getStart(sourceFile))`, which is also the line where the outermost call starts."
```
<!-- GRILL-FINDINGS:END -->

## Summary

The round-2 replan finding G2-1 is addressed. The Approach now lists the callee shapes the indexed path does not
read. Step 3 refuses each one by name, step 10 pins that each gives no record, and step 11 names them in LIMITS and in
residual 15. I checked the parity claim against `parseLiteralJsTestCall` (`signals/testLines.ts`) this run: it reads
a head word, then only `.word` members, then blanks and `(`. So leaving these shapes unread loses nothing the line
reader catches today.

I also checked these claims this run:

- The deletion clause is expected to delete nothing (Risks, first bullet). The fallback still uses `parseJsTestCall`,
  the removed-name set, the alias maps through `ti03AliasMaps.forFile`, and `TI04_TAIL_TRIGGERS`, so this reading
  holds.
- The source file is parsed with parent nodes set (`testIndex/parse.ts`).
- `MAX_TEST_INDEX_CHARS` (524,288) is far above the size of AC-5's text.
- No test destructures or compares the whole object `indexTestFileWithImports` returns in a way that an added `focus`
  key would break.
- The existing TI04 fixtures that carry base and head texts agree with their diffs, so they give the same result on
  the indexed path.
- The doc pins on residual 15 (the setup-file names) and on the TI03 bullet ("TI04 reads call lines only") can be
  kept.
- `CHANGELOG.md`'s Unreleased section has a `### Changed` heading.

Concerns:

- **G3-1 (important):** the plan says the time stays linear, but the name of a focus record is built by collapsing
  the whole first-argument source before cutting it. With nested focus calls the cost becomes depth times length. I
  measured about 8.5 ms per nesting level on a 500 KB file, which is several seconds per file side. This breaks a
  stated SPEC Constraint. The fix is cheap: bound the source before collapsing it in `focus.ts`. The same pattern
  already exists in `blockCall`, but only behind block arguments.
- **G3-2 (minor):** no test pins the fallback for an added file whose head was not indexed, or for a `notRun` run. A
  mistake there would fail open without any test noticing.
- **G3-3 (minor):** a compared `.py` file with no `python3` sends every JS/TS file of the change back to the line
  reader. LIMITS should say so. Mode block still fails closed; mode warn does not.
- **G3-4 (minor):** in a file holding a lone CR, U+2028 or U+2029, TypeScript's line numbers drift from git's. The
  signal still fires, but at the wrong line, and nothing documents this.

These SPEC questions are still open, and the plan's Risks carry them as triaged. They are not raised again here:

- whether `fit`/`fdescribe` should need block-like arguments (G1-2);
- whether a side with 1 to 10 syntax errors should fall back to the line reader (G1-3);
- whether the index path should read any of the unread callee shapes (G2-1).

Griller notes:

- Architecture fits: `testIndex/focus.ts` reads the root `jsTestNames.ts` and its `testIndex` neighbour `blocks.ts`,
  as `walk.ts` already does.
- Coupling: the seams are clean, since `jsFocus` is immutable data passed explicitly to one reader.
- Security and privacy: the scanners are clean, and no test text reaches a signal.
- Performance: see G3-1.
- Testability: a verification approach is present (the step 10 unit test and AC-1 to AC-15), with the gap in G3-2.
- Error handling, observability and migrations: not applicable to a pure core change that has defined fallbacks.
- Documentation and comprehension: covered by G3-3 and G3-4.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 1 important, 3 minor) — for the human to weigh before /pharn-build
