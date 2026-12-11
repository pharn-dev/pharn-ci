# GRILL — ti14-parsed-config-3 (round 3)

Plan: `pharn/features/ti14-parsed-config-3/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti14-parsed-config-3) · round: 3 (grill-round.mjs current: archived 2, replan_from r2)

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
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:127"
  problem: "When the copies decide, the exclusion line rule can still put the finding on a coverage.file item, the location the plan rules out under G1-1. Example: the head commit appends `src/legacy/**` to `coverage.file` as line 4 and to `coverage.exclude` as line 7. coverage.file accepts globs (config.ts line 485). Today's `fresh` matches line 4 through `known`, which holds the head list. That pattern is in `newPatterns`, so branch one keeps line 4, and `addedExclusions(hunks, newPatterns)` would also match the bare item on line 4 first. The finding still fires at the mode's severity, so nothing fails open. But it contradicts the SPEC Assumption the plan cites ('an added exclusion on the added line that holds it'). The plan should either prefer a candidate tied to an added `exclude:` key, or state this as a known bound in Risks and docs/LIMITS.md."
  evidence: "`fresh.line` when `normalizedPattern(fresh.value)` is in `newPatterns`; else the first candidate of `addedExclusions(file.hunks, newPatterns)` whose normalized value is in `newPatterns` and is not in the removed values"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:171"
  problem: "Step 1 gives the builder two instructions that conflict. It says to leave the merge-base path of readConfigFileAt byte for byte as it is, and also to move that path's tail (folder tree, entry mode, blob, decode) into a local helper both paths call. Moving the tail changes the merge-base path's code. The plan should say whether 'byte for byte' means the code or the merge-base results that ac-config-file-at-rev.test.ts pins."
  evidence: "Leave the `\"merge-base\"` path byte for byte as it is. ... Factor the shared tail (folder tree, entry mode, blob, decode) into one local helper both paths call, so the bounds cannot drift apart."
- id: G3-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:330"
  problem: "Step 8 is unclear for the table's `deleted` cell. There `s.head` is null. If 'absent when null' is read as omitting `headFiles`, every `<HEAD_OID>:` lookup is missing and the head read is unreadable, so the cell stays on the fallback. Step 8's first bullet and Risks say instead that the deleted cell goes through the copies by way of a HEAD tree with no `.pharn` entry. Step 8 should say that the deleted cell passes `headFiles: {}`, a HEAD tree without the config, so the existing table exercises the walk's absent path, as Risks claims."
  evidence: "Make `packages/cli/test/ac-config-at-merge-base-table.test.ts` pass each scenario's head copy (`s.head`, absent when `null`) as `headFiles`, with every expectation unchanged."
- id: G3-4
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:349"
  problem: "Step 9 corrects three sentences of THREAT-MODEL row C10 but leaves two that the change makes false or incomplete. First, the third cell's 'Nothing from the text reaches the report: the messages name the path only' becomes false for the merge-base copy too: in AC-1 the `90` in the TI14 detail is parsed from the merge-base copy, because the diff line is cut. Second, the threat cell describes only a copy 'written by an earlier pull request'. The new read is of text the pull request under review wrote, and that text now decides whether TI14 fires. The row should say why that is bounded: the same parser reads that committed copy in every later run, and an unknown copy falls back."
  evidence: "Add that the copy at HEAD is read for TI14 alone, by the same reader, with the same bounds as the copy at the merge base: ... it never reaches a gate, and nothing from its text reaches the report but the two numbers of a threshold finding."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The round-3 plan fixes both round-2 replan findings. G2-1: the head read now walks every prefix of the path. A link,
a file or a submodule on the way is `unreadable`, and `absent` needs a tree the reader has read that lacks the next
name. G2-2: Step 9 names the three sentences of THREAT-MODEL row C10 that become false and says how to correct each.

Checked against the live tree and git this run:

- the walk's premises, with git 2.50.1 on a real temporary repository: `<head>:` gives the root tree. With a
  submodule entry at `.pharn`, both `.pharn` and `.pharn/ci.yml` read `missing` while the root tree lists `.pharn`
  (mode 160000). With a submodule entry at `.pharn/ci.yml`, the folder is a tree and the path reads `missing`. With
  `.pharn/` deleted, both read `missing` and the root tree has no `.pharn` entry. So the walk tells "no entry" apart
  from "not a regular file" in each case;
- that `readConfigFileAt`, `batchCheck`, `batchRead` and `treeEntry` take what the walk needs (`<oid>:` for the root,
  a tree read by id);
- that `parseThreshold` accepts `080`, so the identity case decides through the copies and not through a parse
  failure;
- that `parseConfig` normalizes `./dist/**` to `dist/**`;
- that no docs test pins a C10 or LIMITS sentence Step 9 rewrites, apart from the two LIMITS phrases the plan keeps;
- that only `gather-gitattributes.test.ts` reads the table fake's `batchInputs`, and only for `.gitattributes`;
- that the CHANGELOG Unreleased section has a `### Fixed` heading.

The four concerns below are all minor-severity. None is a fail-open:

- **G3-1.** One edge case breaks the exclusion line rule. A glob added both to `coverage.file` and to
  `coverage.exclude` still puts the finding on the `coverage.file` line. That is the location G1-1's argument rules
  out. The finding still fires.
- **G3-2.** Step 1 tells the builder both to leave the merge-base path "byte for byte" and to move its tail into a
  shared helper.
- **G3-3.** Step 8's "absent when null" can be read so that the table's `deleted` cell stays on the fallback. Risks
  says that cell goes through the copies.
- **G3-4.** Two more C10 sentences go stale or incomplete. "Nothing from the text reaches the report" is now false
  for the merge-base copy too. The threat cell does not name the new input: text the pull request under review wrote,
  which now decides TI14.

Considered and not raised, for the planner's information:

- A case-only rename of `.pharn/` on a case-insensitive runner. The walk reads it as `absent`, which is the deleted
  config the SPEC Assumptions call known.
- `.gitattributes` working-tree filters that could make a later working-tree read differ from the committed blob. This
  is the existing behaviour of CORE-95, and raising it here would be speculative (P7).

What the other axes found:

- Architecture and coupling: the I/O stays in node-io and core receives plain data, so the seams are clean.
- Error handling: every new read keeps the never-throw `unreadable` result.
- Performance: one extra bounded `cat-file --batch-check` and at most two `--batch` reads, only when the config
  changed. No risk.
- Observability: not applicable. The report's signals are the output.
- Documentation and comprehension: LIMITS, THREAT-MODEL, config.md, the CHANGELOG and the doc comments are all
  planned, and the reasons for the walk, `plainDecimal` and the mixed-line choice are written down.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 4 advisory) — for the human to weigh before /pharn-build. This verdict makes no claim about the plan's quality.
