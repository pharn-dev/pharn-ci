# REGRESSION — ti10-pipe-after-run-and-quotes-2

base: `3019cf9fd40543cfbac78cac541373faab0df081` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: REUSED — the run marker, the reuse record, the stamp and its logs agree with this invocation's BASE requirement (sha256 `1f7282a80bde2ac124ac554e99ed21a456ec83d9d2a02e828c35dfe9d95894a5`; that an earlier /pharn-regress of this run produced them is advisory), so this invocation created no base worktree, ran no install and ran no base gate; `gate_run.base.stamp_sha256` in regression-report.json names the stamp.

install: none run by this invocation (the BASE evidence was reused).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (71):

```text
CHANGELOG.md
docs/LIMITS.md
docs/PRECISION.md
docs/checks/test-integrity.md
fixtures/test-integrity/TI10/block-pipe-after-and-upload/change.diff
packages/action/dist/index.js
packages/core/src/signals/ti10.ts
packages/core/test/ti10-case-fixtures.test.ts
docs/precision/core-591/TI10.md
docs/precision/core-591/review.csv
fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-after-semicolon/change.diff
fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-coverage-upload/change.diff
fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-into-xargs/change.diff
fixtures/test-integrity/TI10/block-pipe-run-tee-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-run-tee-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-run-tee-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-run-tee/change.diff
fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-upload-or-true/change.diff
fixtures/test-integrity/TI10/block-quoted-exclude-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-quoted-exclude-sources/change.diff
fixtures/test-integrity/TI10/block-quoted-exclude-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-quoted-exclude/change.diff
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/change.diff
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe/change.diff
fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/base/package.json.txt
fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/change.diff
fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/head/package.json.txt
fixtures/test-integrity/TI10/pass-pipe-after-and-upload/change.diff
fixtures/test-integrity/TI10/pass-quoted-pipe-sources/base/package.json.txt
fixtures/test-integrity/TI10/pass-quoted-pipe-sources/change.diff
fixtures/test-integrity/TI10/pass-quoted-pipe-sources/head/package.json.txt
fixtures/test-integrity/TI10/pass-quoted-pipe/change.diff
packages/core/test/ac-ti10pq2-docs.test.ts
packages/core/test/ac-ti10pq2-fixtures.test.ts
packages/core/test/ac-ti10pq2-pipe-after-run.test.ts
packages/core/test/ac-ti10pq2-quotes.test.ts
packages/core/test/ti10-pipe-quote-growth.test.ts
packages/core/test/ti10-pipe-quote-keeps.test.ts
pharn/features/ti10-pipe-after-run-and-quotes-2/AC-TESTS.lock.json
pharn/features/ti10-pipe-after-run-and-quotes-2/AC-TESTS.md
pharn/features/ti10-pipe-after-run-and-quotes-2/BUILD.md
pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.md
pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.r1.md
pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.r2.md
pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md
pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.r1.md
pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.r2.md
pharn/features/ti10-pipe-after-run-and-quotes-2/SPEC.md
pharn/features/ti10-pipe-after-run-and-quotes-2/SUPERVISOR.json
pharn/features/ti10-pipe-after-run-and-quotes-2/VERIFY.md
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.r1.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.r2.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.r1.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.r2.json
pharn/features/ti10-pipe-after-run-and-quotes-2/verify-report.json
```

declared (52):

```text
packages/core/src/signals/ti10.ts
packages/core/test/ti10-case-fixtures.test.ts
packages/core/test/ti10-pipe-quote-keeps.test.ts
packages/core/test/ti10-pipe-quote-growth.test.ts
fixtures/test-integrity/TI10/block-pipe-after-and-upload/change.diff
fixtures/test-integrity/TI10/pass-pipe-after-and-upload/change.diff
fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/change.diff
fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/base/package.json.txt
fixtures/test-integrity/TI10/pass-pipe-after-and-upload-sources/head/package.json.txt
fixtures/test-integrity/TI10/pass-quoted-pipe/change.diff
fixtures/test-integrity/TI10/pass-quoted-pipe-sources/change.diff
fixtures/test-integrity/TI10/pass-quoted-pipe-sources/base/package.json.txt
fixtures/test-integrity/TI10/pass-quoted-pipe-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-run-tee/change.diff
fixtures/test-integrity/TI10/block-pipe-run-tee-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-run-tee-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-run-tee-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-coverage-upload/change.diff
fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-coverage-upload-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-after-semicolon/change.diff
fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-after-semicolon-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-upload-or-true/change.diff
fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-upload-or-true-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-pipe-into-xargs/change.diff
fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/change.diff
fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-pipe-into-xargs-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-quoted-exclude/change.diff
fixtures/test-integrity/TI10/block-quoted-exclude-sources/change.diff
fixtures/test-integrity/TI10/block-quoted-exclude-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-quoted-exclude-sources/head/package.json.txt
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe/change.diff
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/change.diff
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/base/package.json.txt
fixtures/test-integrity/TI10/block-unbalanced-quote-pipe-sources/head/package.json.txt
docs/LIMITS.md
docs/checks/test-integrity.md
CHANGELOG.md
docs/PRECISION.md
docs/precision/core-591/review.csv
docs/precision/core-591/TI10.md
packages/action/dist/index.js
packages/core/test/ac-ti10pq2-fixtures.test.ts
packages/core/test/ac-ti10pq2-pipe-after-run.test.ts
packages/core/test/ac-ti10pq2-quotes.test.ts
packages/core/test/ac-ti10pq2-docs.test.ts
```

escape-exempt (19) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti10-pipe-after-run-and-quotes-2/AC-TESTS.lock.json
pharn/features/ti10-pipe-after-run-and-quotes-2/AC-TESTS.md
pharn/features/ti10-pipe-after-run-and-quotes-2/BUILD.md
pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.md
pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.r1.md
pharn/features/ti10-pipe-after-run-and-quotes-2/GRILL.r2.md
pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md
pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.r1.md
pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.r2.md
pharn/features/ti10-pipe-after-run-and-quotes-2/SPEC.md
pharn/features/ti10-pipe-after-run-and-quotes-2/SUPERVISOR.json
pharn/features/ti10-pipe-after-run-and-quotes-2/VERIFY.md
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.r1.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-findings.r2.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.r1.json
pharn/features/ti10-pipe-after-run-and-quotes-2/grill-triage.r2.json
pharn/features/ti10-pipe-after-run-and-quotes-2/verify-report.json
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
