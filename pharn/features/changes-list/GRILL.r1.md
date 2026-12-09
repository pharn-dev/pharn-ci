# GRILL — changes-list (pharn/features/changes-list/PLAN.md)

chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions true — lines 172 (revert), 210 (migration), 319 (migration), 323 (migration), 401 (migration), 455 (migration). Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/changes-list/PLAN.md:467"
  problem: "The plan shows the 5 MiB report bound only on AC-5's shape, where coverage hits every added line; diffCoverage.files[].uncoveredLines has no cap (packages/core/src/diffCoverage.ts), so a large, poorly covered change whose report was a few MiB before can cross UPLOAD_REPORT_MAX_BYTES once up to 2 MiB of changes is added, and packages/action/src/upload.ts then skips the whole upload as too_large. The plan neither bounds the rest of the report nor names this as a limit or a regression."
  evidence: "for `changes`, 3,635,692 for the report; the upload path is unchanged (step 2.4, step 4)."
- id: G1-2
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/changes-list/PLAN.md:93"
  problem: "Step 2 also sets linesTruncated when a line number or hunk header is dropped as not a safe integer. That disagrees with the SPEC constraint ('linesTruncated only as true, on a file a per-file cap cut') and with the plan's own schema description in step 5 ('only when a per-file cap cut addedLines or hunks'). A header skipped in the middle of the list while later headers are still kept also means hunks is no longer 'the first 1000' hunks. The plan names this as its own choice; the human should pick the fail-closed shape before the external contract is written."
  evidence: "`linesTruncated: true` only when ranges or headers were cut, a line number was dropped as not a safe positive"
- id: G1-3
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/changes-list/PLAN.md:88"
  problem: "The plan does not say how untrusted path text moves into changes. Paths come from the diff after C-quote decoding, so they can hold newlines, control characters, bidi characters or lone surrogates, and are copied as they are into report.json and the pharn.dev upload; message paths are cleaned with replaceUnsafeChars (packages/core/src/report.ts:1157), but the plan does not state that changes keeps the raw DiffFile.path on purpose (matching) or name the downstream reader that has to treat it as data."
  evidence: "2. **Entry**: `path`; `oldPath` only when `status === \"renamed\"`; `status`; `binary: true` only when the entry has"
- id: G1-4
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/changes-list/PLAN.md:83"
  problem: "The external-contract hunk cap (final per CORE-465) is defined as an alias of the parser's memory bound, so retuning the reader's bound would silently change the contract cap pharn-app relies on. The contract value should live in changes.ts, with the reader's bound tied to it in one place or by a test."
  evidence: "- Constants: `MAX_CHANGED_FILES = 3000`, `MAX_CHANGED_RANGES = 1000`, `MAX_CHANGED_HUNKS = MAX_HUNK_HEADERS`,"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/changes-list/PLAN.md:21"
  problem: "The plan adds a second store of hunk header numbers (hunkHeaders) next to the existing newRanges and explains only the name, not why newRanges is not reused (a different cap, 5000 vs 1000; only on files the keepRanges option selects; never on deleted files; new side only). The next maintainer cannot tell from the plan that the two stores differ on purpose."
  evidence: "`keepRanges` and `newRanges` do not change, so their callers get"
- id: G1-6
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/changes-list/PLAN.md:195"
  problem: "Step 12 asks that every line the change adds or removes, in any file, stays under 400 characters, which is broader than the SPEC constraint (only files whose text the test-integrity signals keep). Step 5's one-line JSON description of changes, and any docs/output.md table row, will likely be longer than that; schema/report.v2.json already has 9 such lines and docs/output.md has 23. The check as written either fails the plan's own schema text or pushes the build to cut the description."
  evidence: "12. **Check**: `pnpm lint`, the full `pnpm test`, and every line this change adds or removes is under 400 characters"
- id: G1-7
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/changes-list/PLAN.md:42"
  problem: "The SPEC's Assumptions name the pins ac-precision-v030-schema, ac-pyparity2-unchanged, ac-py-index-docs, ac-stream-action, ac-stream-adapters and ac-ts-index-deps-dist, and the plan surveys the live pins, but its pin list leaves all six out and does not say that each one was checked and stays green. A reader cannot tell 'checked, no edit needed' from 'not looked at'."
  evidence: "because of the new key: the nine test files named in `## Files` with \"pin\" in their line, and"
- id: G1-8
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/changes-list/PLAN.md:499"
  problem: "AGENTS.md asks that a change adding data that leaves the job update docs/THREAT-MODEL.md in the same PR. The SPEC gives that text to CORE-467, but the plan does not say what happens if this PR merges first: main would upload every changed path to pharn.dev while SECURITY.md Data handling and the threat model do not say so yet. The merge order, or a gate tying the two PRs together, is a question for the human."
  evidence: "- **`docs/THREAT-MODEL.md`.** AGENTS.md asks that a change adding data that leaves the job update the threat model in"
- id: G1-9
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/changes-list/PLAN.md:162"
  problem: "The plan checks the exact size formula, which the 2 MiB budget depends on, against 'random shapes' without saying the generator is seeded, so a failure might not reproduce; the shapes should be a fixed seed or an enumerated list."
  evidence: "lists no hunk; `hunkHeadersCut` sets `linesTruncated`; the size formula equals the real serialized size on random"
```
<!-- GRILL-FINDINGS:END -->

## Summary of concerns (advisory)

The plan is well grounded: it was built against a throwaway prototype run on the live tree, and its fixture diffs,
key positions and size formula check out against the code read this run. Checked this run:

- `unified.ts`: hunk header parsing, cursor clamping, and `finish()` key order with `newRanges` last.
- `check.ts`: `base` is spread by every return path, and `parsedDiff` is null only on the unavailable path.
- `report.ts`: `buildReport` key order.
- Both adapters (`readDiffChunks` feeds `{ parsed }`, the compare API feeds `{ text }`); neither filters files first.
- `gitDiffArgs` uses `--unified=0 --find-renames` with no copy detection, so `copied` never comes up.
- `buildUploadBundle` redacts every string leaf and does not cap `changes`.
- The tests validate with Ajv 2020 in strict mode, which accepts the planned `const` and `minItems`/`maxItems` keywords.

Each fixture hunk's counts were also checked by hand against its lines. The size formula
`S0 + Σd − 2(k−1) + T(t)` holds for two-space-indented JSON. Its `t` is exactly the prefix definition in the SPEC's
second Assumption, not an upper bound.

The three concerns worth weighing before `/pharn-build`:

1. **The 5 MiB bound is only shown on one favourable shape (G1-1).** `diffCoverage` uncovered-line lists have no cap,
   so adding up to 2 MiB can push a large, poorly covered report over the upload limit. The upload would then be
   skipped whole, where today it goes through. Decide between three answers: accept and document it as a limit, size
   the `changes` budget against what the rest of the report leaves, or show that the rest of the report is bounded.
2. **`linesTruncated` for dropped hostile numbers (G1-2).** This is an addition to a contract the SPEC calls final.
   The plan's schema text contradicts its own behaviour. Pick one shape and write it the same way in the builder, the
   schema and `docs/output.md`.
3. **Taint of path strings (G1-3).** `changes` brings every changed path, as the PR author typed it, into the uploaded
   report, so each one becomes data that pharn.dev reads. The plan should say that it carries the raw `DiffFile.path`
   on purpose, and what a reader must assume about it.

The minor findings are wording and robustness points the build can fold in:

- G1-4: keep the contract cap as its own constant.
- G1-5: say why `newRanges` is not reused.
- G1-6: narrow the 400-character check to the files the SPEC names.
- G1-7: name the SPEC-listed pins as checked. I found that the ones I opened no longer hash `report.v2.json`.
- G1-8: settle the merge order with CORE-467.
- G1-9: seed the random size-formula shapes.

Axes with no finding:

- Observability: none is needed, since this adds report data and no runtime path.
- Performance: the budget is linear, and a `measureGrowth` case is planned.
- Error handling: the plan declares how it handles hostile numbers and hand-built entries.
- Privacy: no PII scanner hit. That every changed path now leaves the job is a decision for the SPEC and CORE-467, so
  it is folded into G1-8.

ADVISORY VERDICT: 9 concerns raised (0 blocking-severity, 3 important, 6 minor). This is advisory, for the human to
weigh before /pharn-build. It makes no claim that the plan is sound.
