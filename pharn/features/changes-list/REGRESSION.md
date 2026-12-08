# REGRESSION — changes-list

base: `442465b626083b4a576976552fb7e03ecd81cf9f` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (64):

```text
CHANGELOG.md
docs/output.md
fixtures/coverage-paths/package-relative/report-warn.json
fixtures/coverage-paths/package-relative/report.json
fixtures/golden-cobertura/report.json
fixtures/golden-exclusions/report.json
fixtures/golden-multi/report.json
fixtures/golden/report.json
packages/action/dist/index.js
packages/action/test/ac-accept-signoff-default-golden.test.ts
packages/action/test/ac-accept-signoff-regression.test.ts
packages/core/src/check.ts
packages/core/src/diff/unified.ts
packages/core/src/report.ts
packages/core/test/ac-comment-bold-data.test.ts
packages/core/test/ac-format-golden.test.ts
packages/core/test/ac-header-logo-data.test.ts
packages/core/test/ac-paths-partial.test.ts
packages/core/test/ac-policy3-unchanged.test.ts
packages/core/test/ac-verdict-callout-data.test.ts
packages/core/test/unified.test.ts
schema/report.v2.json
fixtures/changes/README.txt
fixtures/changes/added.diff
fixtures/changes/binary.diff
fixtures/changes/deleted.diff
fixtures/changes/files.txt
fixtures/changes/math.info
fixtures/changes/modified.diff
fixtures/changes/no-counts.diff
fixtures/changes/ranges.diff
fixtures/changes/rename-edited.diff
fixtures/changes/rename-pure.diff
fixtures/changes/two-files.diff
fixtures/changes/unknown-to-coverage.diff
packages/cli/test/ac-changes-list-adapters.test.ts
packages/core/src/changes.ts
packages/core/test/ac-changes-list-budget.test.ts
packages/core/test/ac-changes-list-caps.test.ts
packages/core/test/ac-changes-list-no-text.test.ts
packages/core/test/ac-changes-list-presence.test.ts
packages/core/test/ac-changes-list-ranges.test.ts
packages/core/test/ac-changes-list-schema.test.ts
packages/core/test/ac-changes-list-statuses.test.ts
packages/core/test/ac-changes-list-two-files.test.ts
packages/core/test/changes-build.test.ts
packages/core/test/diff-hunk-headers.test.ts
packages/core/test/without-changes.ts
pharn/features/changes-list/AC-TESTS.lock.json
pharn/features/changes-list/AC-TESTS.md
pharn/features/changes-list/BUILD.md
pharn/features/changes-list/GRILL.md
pharn/features/changes-list/GRILL.r1.md
pharn/features/changes-list/GRILL.r2.md
pharn/features/changes-list/PLAN.md
pharn/features/changes-list/PLAN.r1.md
pharn/features/changes-list/PLAN.r2.md
pharn/features/changes-list/SPEC.md
pharn/features/changes-list/grill-findings.json
pharn/features/changes-list/grill-findings.r1.json
pharn/features/changes-list/grill-findings.r2.json
pharn/features/changes-list/grill-triage.json
pharn/features/changes-list/grill-triage.r1.json
pharn/features/changes-list/grill-triage.r2.json
```

declared (48):

```text
packages/core/src/diff/unified.ts
packages/core/src/changes.ts
packages/core/src/report.ts
packages/core/src/check.ts
schema/report.v2.json
docs/output.md
CHANGELOG.md
fixtures/changes/README.txt
fixtures/changes/files.txt
fixtures/changes/math.info
fixtures/changes/added.diff
fixtures/changes/modified.diff
fixtures/changes/rename-edited.diff
fixtures/changes/rename-pure.diff
fixtures/changes/deleted.diff
fixtures/changes/binary.diff
fixtures/changes/unknown-to-coverage.diff
fixtures/changes/two-files.diff
fixtures/changes/ranges.diff
fixtures/changes/no-counts.diff
fixtures/golden/report.json
fixtures/golden-cobertura/report.json
fixtures/golden-exclusions/report.json
fixtures/golden-multi/report.json
fixtures/coverage-paths/package-relative/report.json
fixtures/coverage-paths/package-relative/report-warn.json
packages/core/test/without-changes.ts
packages/core/test/diff-hunk-headers.test.ts
packages/core/test/changes-build.test.ts
packages/core/test/unified.test.ts
packages/core/test/ac-policy3-unchanged.test.ts
packages/core/test/ac-verdict-callout-data.test.ts
packages/core/test/ac-header-logo-data.test.ts
packages/core/test/ac-comment-bold-data.test.ts
packages/core/test/ac-paths-partial.test.ts
packages/core/test/ac-format-golden.test.ts
packages/action/test/ac-accept-signoff-default-golden.test.ts
packages/action/test/ac-accept-signoff-regression.test.ts
packages/action/dist/index.js
packages/core/test/ac-changes-list-statuses.test.ts
packages/core/test/ac-changes-list-two-files.test.ts
packages/core/test/ac-changes-list-ranges.test.ts
packages/core/test/ac-changes-list-caps.test.ts
packages/core/test/ac-changes-list-budget.test.ts
packages/core/test/ac-changes-list-no-text.test.ts
packages/core/test/ac-changes-list-presence.test.ts
packages/cli/test/ac-changes-list-adapters.test.ts
packages/core/test/ac-changes-list-schema.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/changes-list/AC-TESTS.lock.json
pharn/features/changes-list/AC-TESTS.md
pharn/features/changes-list/BUILD.md
pharn/features/changes-list/GRILL.md
pharn/features/changes-list/GRILL.r1.md
pharn/features/changes-list/GRILL.r2.md
pharn/features/changes-list/PLAN.md
pharn/features/changes-list/PLAN.r1.md
pharn/features/changes-list/PLAN.r2.md
pharn/features/changes-list/SPEC.md
pharn/features/changes-list/grill-findings.json
pharn/features/changes-list/grill-findings.r1.json
pharn/features/changes-list/grill-findings.r2.json
pharn/features/changes-list/grill-triage.json
pharn/features/changes-list/grill-triage.r1.json
pharn/features/changes-list/grill-triage.r2.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
