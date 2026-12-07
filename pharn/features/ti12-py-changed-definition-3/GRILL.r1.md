# GRILL — ti12-py-changed-definition-3 (round 1)

Plan: `pharn/features/ti12-py-changed-definition-3/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 73 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

The PLAN and SPEC are `trust: untrusted` DATA; every `problem` and `evidence` below inherits that tag.

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P0"
  severity: important
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:231"
  problem: "The plan claims (step 13, 'Why it is bounded', lines 269-271, carried into a doc comment) that one detectTI12 call does work linear in its input, but the first module search of every Python mock is left uncharged and is today's loop, which joins parts.slice(0, k) for every k (mockTargets.ts:140-141, read this run) and so costs about the square of a specifier's length; the plan's own Risks admit this at line 617. The SPEC Cost constraint also says every module prefix tried is counted against a step budget. Reword the claim so it covers only the added work, or bound or charge the first search, and ask the human whether the SPEC's 'every module prefix tried' includes today's search."
  evidence: "\"a Python mock finds { target: F, rest } with resolvePythonModule(parts, changed, parts.length - 1, 1) (today's search, not charged; null stays null)\" vs line 271 \"call does work linear in its input\""
- id: G1-2
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:130"
  problem: "changedLinesOf checks 'added' before it checks whether newRanges is present, so an added Python source in a diff parsed without ranges (a direct core caller passing { parsed } from readDiffChunks without the option, while pythonTestIndex holds sources) counts as fully read. In that case an import binding to httpx, or a class member the class does not define, stops counting. The SPEC Constraint says a changed source file whose diff entry carries no line ranges, 'a parsed diff read without asking for them included', keeps today's warning. Return 'unknown' for any entry without newRanges first, and add an added-file case to the 'ranges absent' test."
  evidence: "step 4 order: \"an `added` entry is all\" comes before \"a `binary` entry, an entry with `newRangesCut`, and an entry with no `newRanges` are unknown\""
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:270"
  problem: "The step budget grows with the definitions and bindings of every parsed source (up to 200 files and 16 MiB), and each step may build and hash four candidate paths of up to about 1000 code units. Hostile sources can therefore grow the budget with filler files and spend it in one file holding thousands of same-name bindings, patched by mocks with distinct rests of about 1000 units: tens of millions of steps at thousands of code-unit operations each. That is linear in the input, but with a constant large enough to stall core, which has no timeout. The growth tests check only the N-to-4N ratio and hold no absolute budget, so they cannot catch it. Charge the budget in code units, or cap the candidates per name, and state the worst-case absolute work."
  evidence: "\"caps make each step's work at most about 1000 code units; the budget is linear in the input\" with \"LOOKUP_BASE_STEPS + LOOKUP_STEPS_PER_ENTRY × (definitions and bindings over every parsed source + mockCount)\""
- id: G1-4
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:260"
  problem: "Question for the human. In a sibling module, `from . import near` or `from pkg import near` that reaches a changed pkg/__init__.py which does not bind `near` is reported and names __init__.py. Python would import the untouched submodule pkg/near.py there, so this reading conflicts with the SPEC Scope ('does not fall back to a changed package __init__.py above it') and with 'a finding names the file that holds the patched definition'. The plan takes the must-trigger Constraint reading, which is the side that reports more, but the SPEC can be read either way."
  evidence: "\"the same import in a sibling module that the search answers with a changed `pkg/__init__.py` goes on into it as any hit does, and a name it does not bind is a name not found, which counts and names that `__init__.py`\""
- id: G1-5
  type: FINDING
  rule_id: "P0"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:64"
  problem: "The claim that a hostile source cannot cost the run its test index through a format break rests on the Python script and core's strict checks agreeing. Tests on chosen inputs back that agreement (non-BMP names, level, module parts), but no floor primitive does, so the claim should be labeled advisory and 'tested on the listed forms' rather than stated as 'never'."
  evidence: "\"The script never writes a source entry core's checks could reject, so a hostile source cannot cost the run its test index through a format break.\""
- id: G1-6
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:236"
  problem: "Only a failed git read of the changed sources is logged. A source the index refuses, one past the 20 s start deadline or the output budget, one with a lone CR, or one over a read cap becomes 'unread' silently. A Python TI12 warning that comes from that fallback looks the same as one the rule decided, and nobody can see in production how often the best-effort budgets fire. Logging a count, with no file text, is allowed, since the SPEC forbids only a message."
  evidence: "\"an unread file answers the file: not in the lookup, refused, or changed lines unknown\" (no log or count is planned for these causes)"
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:220"
  problem: "No reason is given for LOOKUP_BASE_STEPS = 4096. 'An ordinary mock spends fewer steps than the 16 its own entry adds' is asserted, not measured, and a three-hop mock whose dotted target has several parts can spend more than 16 steps (a memo miss, a visit and up to D.length - M.length + 1 prefixes per hop). So ordinary deep chains draw on the base, and the doc comment's 'only hostile input reaches the budget' needs that arithmetic written out, or should be labeled advisory."
  evidence: "\"`LOOKUP_BASE_STEPS = 4096` and `LOOKUP_STEPS_PER_ENTRY = 16`; the doc comment carries the arithmetic (an ordinary mock spends fewer steps than the 16 its own entry adds, so only hostile input reaches the budget)\""
- id: G1-8
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti12-py-changed-definition-3/PLAN.md:307"
  problem: "The script's SOURCE_SECONDS = 20 depends on core's PYTHON_INDEX_TIMEOUT_MS (30 s), but only a comment ties them. The plan pins MAX_OUTPUT_BYTES and MAX_SOURCE_ENTRIES to their core constants in a test, and gives the deadline no such pin, so a change to the parent timeout fails no test."
  evidence: "\"The comment above `SOURCE_SECONDS` says that of the parent's 30 s (`PYTHON_INDEX_TIMEOUT_MS`) ... a parent timeout change should move it\""
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

These claims were checked against the live tree this run: `readDiffChunks` and `ReadDiffOptions` (`chunkInputs.ts`), the
reader's `decideKeep`, `MAX_KEPT_LINES` and the raw `@@` header captures (`diff/unified.ts`), `changedSources` and
`resolveMock` (`mockTargets.ts`), `detectTI12` and `targetsOf` (`ti12.ts`), check()'s text parse and `signalDiff`, the
CLI's (line 302) and the Action's (line 771) `readDiffChunks` calls, `readChangedSources` (no git call when nothing is
selected), `indexPythonTestSources` and `pythonTestSourceFiles` (which keep `.py` files that are test files only, so a
HEAD source added under an existing case's `head/` is never indexed as a test), the core constants
(`PYTHON_INDEX_MAX_STDOUT_BYTES` = 64 MiB, `MAX_PYTHON_RAW_ARRAY` = 524288, `MAX_TEST_NAME_CHARS` = 500), the script's
`json.dumps(..., ensure_ascii=False)` (its output budget must count UTF-8 bytes, not characters), and that no test imports
the helpers `pythonRaw.ts` is to give up. The TI12 fixture readers either name their cases (resolution, no-finding,
modes, hostile-specifier) or check the case shape (`ac-ti06-ti12-docs`), so the new cases and the added `head/` sources
break none of them.

All 24 criteria map to steps, and I traced every example in AC-1 to AC-18 through the planned rule by hand, including
the duplicate-name, own-package, hop-limit and pure-removal cases. Each one reaches the result the SPEC states. This
plan keeps the design that three grill rounds of the stopped run narrowed, and it applies D8 exactly: ranges are
opt-in, no existing comparison is edited, and the indexer keeps its arity when no source changes.

The concerns fall in three groups:

- **Two places where the plan departs from the SPEC.** G1-2: an added file read without ranges is treated as read,
  where the SPEC requires today's warning. This is a one-line reordering in `changedLinesOf`. G1-1: the plan claims
  linear work, but today's quadratic first module search stays outside the budget. The plan's Risks admit it, while its
  doc comment would state the opposite.
- **The absolute cost of the lookup (G1-3).** The work is linear, but its constant (budget entries × up to about 1000
  code units × 4 candidates per step) is large enough that hostile sources could keep core busy for a long time. The
  ratio-only growth tests cannot show it. G1-7 is the same arithmetic seen from the ordinary-input side.
- **Smaller points.** One SPEC reading for the human (G1-4, sibling-module `from . import x` into a changed
  `__init__.py`). One "never" claim that is tested, not floor (G1-5). No production signal for unread sources (G1-6).
  The deadline constant is tied to the parent timeout by a comment only (G1-8).

Grillers that raised nothing:

- architecture: it fits. The plan factors out the existing search, reuses `readChangedSources` and `readTestSources`,
  and moves the strict-check helpers to break a cycle.
- coupling: no other entanglement beyond G1-8.
- documentation: every doc the SPEC names is declared. README.md and SECURITY.md hold no sentence about which files
  the Python index reads (grepped this run), so nothing there goes false.
- error-handling: every unread cause falls back to today's warning.
- privacy: the scanner is clean, and no personal data is involved.
- security: the scanner is clean. Untrusted names are `Map` keys only, and source text never reaches a report or a log.
  The availability risk is G1-3.
- testability: the verification is extensive and every criterion is mapped.

ADVISORY VERDICT: 8 concerns raised (3 important-severity, 5 minor, 0 blocking-severity) — for the human to weigh before /pharn-build. This is model judgment; it makes no claim that the plan is sound.
