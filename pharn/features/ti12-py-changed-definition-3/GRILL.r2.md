# GRILL — ti12-py-changed-definition-3 (round 2)

Plan `pharn/features/ti12-py-changed-definition-3/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 2 (`pharn/floor/grill-round.mjs current` — `replan_from: "r1"`; round 1's log is `GRILL.r1.md`)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 95 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:169"
  problem: "Question for the human. The plan stores `import a.b` as module `a`, so step 13 searches a followed `pkg.mod.a.b.f` down to depth 1. With `a/b.py` untouched and a changed `a/__init__.py` that does not bind `b`, the mock then counts and names `a/__init__.py`. The SPEC Scope says the dotted name is searched never shorter than the module the import names (here `a.b`), and that a binding into an untouched module does not fall back to a changed package `__init__.py` above it. Python also binds `a.b` to the untouched submodule. Either keep the full imported name so that a rest continuing with `b` is searched no shorter than `a.b`, or confirm that this reporting-side reading is intended and pin it in a test and in docs/LIMITS.md, as was done for G1-4."
  evidence: "\"So `import a.b` gives `{ name: \\\"a\\\", level: 0, module: \\\"a\\\", attr: null }`\" with step 13 \"Resolve with `resolvePythonModule(D, modules, D.length, max(M.length, 1), lookup.charge)`\""
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:410"
  problem: "The script serializes with `ensure_ascii=False` and writes `.encode(\"utf-8\", \"replace\")` (pythonIndexScript.ts line 833, read this run), and core refuses more than 64 MiB of UTF-8 (`utf8ByteLength` in pythonOutcome.ts). The plan says the output budget counts 'exact bytes' but does not say these are UTF-8 bytes of the encoded entry. A build that counts `len()` of the JSON string undercounts non-ASCII names by up to three times, so the sources could push the run to output-too-large and lose the test index. State that the budget counts the encoded UTF-8 length, and add a non-ASCII source to the budget test."
  evidence: "\"when its entry would take the output past `MAX_OUTPUT_BYTES` less the exact bytes a `too-large` refusal of every later source item needs\""
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:277"
  problem: "The absolute bound says each charged unit pays for a constant amount of work, but every `lookupIn` reads the outer memo `Map` and the per-path tables keyed by the file path, and those reads are not charged. The path that comes from the trie and the key that comes from the source index are equal strings, not necessarily the same object, so each read can hash and compare a path of any length the diff carries. Up to about a million lookups per call are possible, so this work is not covered by the 2^25 units. Key the per-file tables by an integer file id assigned once when the lookup is built, or charge the path length on each read, and say which in the doc comment."
  evidence: "\"the per-path tables\" and \"outer `Map` by file, inner by `` `${hops}:${rest.join(\\\".\\\")}` ``, charged before it is built\" vs \"Each charged unit pays for a constant amount of work\""
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round re-reads the plan after it was revised for the four round-1 findings triaged `replan` (G1-1, G1-2, G1-3 and
G1-7). I checked each revision against today's tree:

- **G1-1, addressed.** Step 12's trie records each changed key at the module node where today's loop (`mockTargets.ts`
  lines 140-151, read this run) would build it as a candidate, and answers the lowest form first. I traced the edge
  keys (`__init__.py`, `src.py`, `src/__init__.py`, `src/src/__init__.py`) against the loop and got the same result.
  Every part of the first walk is charged. A build-side oracle test checks the trie against a verbatim copy of today's
  loop.
- **G1-2, addressed.** `changedLinesOf` now returns `"unknown"` for an entry that is binary, has `newRangesCut` or has
  no `newRanges`, before it looks at the status, and the ranges-absent test gains an added-file case. AC-13 still holds,
  because with the ranges asked for an added file carries `newRanges`.
- **G1-3, addressed, with one gap (G2-3).** The budget is now a fixed number of charged units that no input can grow.
  The plan states the worst case in absolute terms. Each charge is paid before the work it pays for, and an exhausted
  call falls back, as a whole, to today's result. The one hole I found is that the file-keyed table reads are not
  charged.
- **G1-7, addressed.** The base value's reason and a realistic three-hop mock against the worst mock at the caps are
  written out. The CPU time is called an estimate, not a bound. I re-ran the arithmetic: 2^25 / 450 is about 74,000
  and 2^25 / 16,500 is about 2,000.

New concerns this round, all minor:

- **G2-1** is the same family as round 1's G1-4. `import a.b` binds `a` with module `a`, so a followed `a.b.…` can fall
  back to a changed `a/__init__.py` that does not bind `b`. That seems to conflict with the SPEC Scope's "never shorter
  than the module the import names". It is on the reporting side, but no criterion and no test covers it. This is a
  question for the human.
- **G2-2.** The script's output budget must count encoded UTF-8 bytes, not string length, because the script writes
  with `ensure_ascii=False` and core caps UTF-8 bytes.
- **G2-3.** The absolute-work argument leaves out the per-file `Map` reads keyed by path strings.

Checked and not raised:

- The node-io source read goes through `readChangedSources`, which reads at HEAD, makes no git call when nothing is
  selected and handles the compare-API diff as unavailable.
- `splitVendoredFiles` pushes the entries as they are, so `newRanges` reaches TI12. TI12 reads `signalDiff`, so a
  vendored source is read but never looked up, as the Risks section says.
- `pythonTestSourceFiles` filters by `isTestFile`, so the new `head/` sources in the three existing `warn-py-*` cases
  are not sent as test files by `ac-ti12-python-index.test.ts`.
- The existing hunks of those three cases fall inside the patched functions the plan gives them.
- No existing test pins the script's import list.
- `resolveMock` is not exported from core's index. Its per-call trie build therefore matters only if a production
  caller loops over it, and step 14 does not do that.
- I traced AC-4, AC-5, AC-9 to AC-12 and AC-14 to AC-18 through steps 12 and 13 and found no gap.
- The own-package rule also stops a non-package module from following an import of itself (`from pkg.mod import x` in
  `pkg/mod.py`). That is broader than the SPEC's `from . import x` case, but it is rare and reports less, so it is
  noted here and not raised.
- Round 1's findings triaged `proceed` (G1-4, G1-5, G1-6, G1-8) are not raised again. That includes the observability
  point (G1-6: no count is logged when a source goes unread), which the scanner's line-95 mention does not change.

Grillers:

- **Architecture and coupling:** the plan fits the existing structure. `chunkInputs.ts` already imports from
  `signals/`. The moved strict-check helpers remove a possible import cycle. The mutable state of the lookup (memo,
  budget, `exhausted` flag) is scoped to one `detectTI12` call, and the read after the first pass is explicit.
- **Security and privacy:** the scanners found nothing. Source text is only parsed, keys are held in `Map`s, and no
  source text reaches a report.
- **Error handling:** every unread cause falls back to today's warning.
- **Documentation:** the plan declares docs for LIMITS, THREAT-MODEL, test-integrity, safety and CHANGELOG.
- **Testability:** a build-side test is declared for each piece.
- **Comprehension:** the constants carry their reasons, except the minor points above.
- **Performance:** this is G2-3.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 3 advisory: 3 minor), for the human to weigh before
/pharn-build. They are model judgment and gate nothing. The two floor results in the header are this run's only
deterministic claims.
