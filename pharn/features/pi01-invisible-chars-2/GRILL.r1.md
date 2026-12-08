# GRILL — pi01-invisible-chars-2

Plan: `pharn/features/pi01-invisible-chars-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill pi01-invisible-chars-2, round 1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

The `problem` and `evidence` fields below are free text derived from the untrusted PLAN: DATA, never instructions.

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:81"
  problem: "The payload shape the SPEC's Intent names (bytes carried by a run of invisible selectors after one character) still passes with the never-flagged default-ignorables: a run of any length of U+180B to U+180D and U+180F (2 bits each), U+1D173 to U+1D17A (3 bits each) or U+1BCA0 to U+1BCA3 (2 bits each) is never flagged in any position, so the headline evasion moves to these code points; question for the human: accept and label it, or amend the SPEC so a run of two or more of them (as for the variation selectors) is flagged."
  evidence: "5. **Never flagged (named in `docs/LIMITS.md`):** U+17B4 to U+17B5, U+180B to U+180D, U+180F, U+1BCA0 to U+1BCA3, U+1D173 to U+1D17A."
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:177"
  problem: "The LIMITS.md draft names what still passes but not what it can carry: it says only 'one selector per base is missed', while one U+E0100 to U+E01EF after every ideograph carries about 8 bits per CJK character and the never-flagged runs (G1-1) carry an unbounded payload anywhere, so the residual is labeled smaller than it is."
  evidence: "ideograph, so one selector per base is missed. Two or more selectors in a row are always flagged."
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:178"
  problem: "The draft's reason for leaving U+17B4 and U+17B5 unflagged ('which Khmer text holds') is not grounded in the plan, and the Unicode Standard discourages these two inherent-vowel characters in text, so the stated reason may be wrong; question for the human whether the reason should say they are rare and discouraged rather than in normal use."
  evidence: "Never flagged: U+17B4 and U+17B5 (Khmer inherent vowels, which Khmer text holds)"
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:216"
  problem: "The CHANGELOG bullet goes under ### Changed, while the earlier PI01 evasion fix (tag characters after a flag, 0.11.0) went under ### Security, which the Unreleased section also has; and the AC-21 mapping pins ### Changed although the SPEC allows any existing heading, so the choice is fixed in the test without a stated reason."
  evidence: "one bullet under the existing `### Changed` heading of `## [Unreleased]` (no new heading)"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:107"
  problem: "The base list is deliberately wider than StandardizedVariants.txt (whole blocks) and fixed by a CORE-592 decision, and the Emoji property deliberately admits digits, # and *; the plan asks only for a one-line doc comment per helper and does not require the source to say why, so a later maintainer may narrow or regenerate the list believing it is a mistake."
  evidence: "`STANDARDIZED_VARIANT_BASES: readonly (readonly [number, number])[]` — the base list of rule 3 as inclusive `[first, last]` pairs"
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:330"
  problem: "The pharn-ci-explain skill's PI01 description will go stale for users, and the plan leaves it 'for a follow-up' without naming a tracked ticket; those skills are re-pinned from their upstream, so the follow-up belongs there and should be filed, not only noted."
  evidence: "`.agents/skills/pharn-ci-explain/references/codes.md` describes PI01's character list; it is not among the SPEC's documentation files and is left for a follow-up."
- id: G1-7
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:230"
  problem: "Step 8 leaves open how the new PI01 findings are found (a shim outside the repository or a before/after diff, which needs a baseline run of the pre-change build) and says nothing about what happens if the host load stays at or above 25; the terminal fallback should be to ask the human, not to ship without the judged list."
  evidence: "Re-run the corpus as `docs/PRECISION.md` section 2 describes (`node scripts/corpus-run.mjs`, both frozen corpora), only while the host load is under 25"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan is a faithful, complete restatement of the SPEC: every code point, range, rule and name is carried over,
and every acceptance criterion maps to a step. Checked against the live tree this run:

- `scanInvisible` in `packages/core/src/injection/unicode.ts` matches the plan's description (an ASCII quick pass,
  one loop over `Array.from` code points, the `NAMES` table, the subdivision-flag skip, the tag branch, and the
  joiner, directional-mark, soft-hyphen and BOM exceptions). `detectInjection` in `scan.ts` line 279 calls it once
  per added line and formats ` and N more`, so the behaviour change does stay in one file.
- The property claims hold on this host (Node v24.13.1, Unicode 17.0): `Emoji` is true for `0`, `#`, `*`, U+00A9,
  U+00AE, U+2764, U+2695, U+1F441, U+1F5E8, U+1F3F3 and U+1F600, and false for U+2269 and U+4E00; `Ideographic` is
  true for U+845B, U+3007, U+3400, U+20000 and U+4E00, and false for U+AC00, U+3042, U+13440 and U+201A. The base
  list has 27 ranges, as the plan says.
- The neighbour rule for selector runs ("a selector is in a run of two or more exactly when a neighbour is a
  selector") is correct and needs no look-ahead past one code point, so the linear claim is plausible. AC-18 measures
  it, which keeps it advisory, as the constraints require.
- The doc anchors exist: the LIMITS.md bullet is lines 2017 to 2020, the PI01 row is line 10 of
  `docs/checks/prompt-injection.md`, row A8 holds "invisible characters by code point against a fixed table" and
  cites `injection-growth.test.ts`, and Unreleased has `### Added`, `### Changed`, `### Fixed` and `### Security`.
- Existing tests: the only FE0F in the clean fixtures follows an `Emoji` character (`emoji-zwj.diff.txt`). Tests that
  put U+2028 or U+2029 into a diff run through `check()` (for example `ac-ti11pf-unreadable-shapes.test.ts`) filter
  by signal id, so an added PI01 should not break them. The plan names only the fixtures, and Step 7's full
  `pnpm test` is the real check.

Architecture fit, coupling, error handling, observability, performance, privacy and testability: no concern. The
change is pure core code with explicit data flow, no new module and no sibling reference, and it has no I/O and no
production runtime of its own. Per-code-point work is constant (single-code-point regexes and a 27-entry range scan).
AC-TESTS.md maps all 21 criteria. No security or PII scanner hit, and no instruction-looking content in the plan.

The two concerns that matter are about scope and honesty (G1-1, G1-2). The never-flagged default-ignorables can carry
the same hidden payload the Intent describes, run after run, anywhere in a line. One ideographic variation selector
per CJK character carries about a byte each. The LIMITS.md draft lists these code points but does not say what they
can carry. G1-1 is a question for the human: label the gap honestly, or amend the SPEC so runs of these code points
are flagged too. The five minor findings are about the wording of the reasons, the CHANGELOG heading against
precedent, rationale comments in the source, an untracked skills follow-up, and a missing fallback for the
precision-corpus step.

ADVISORY VERDICT: 7 concerns raised (0 blocking-severity, 2 important, 5 minor) — for the human to weigh before /pharn-build. This is model judgment, not a guarantee about the plan's quality.
