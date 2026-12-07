# REGRESSION — text-truncated-tail-scan-3

base: `ad105d9b1b3961dd44e84e66d191629e746f1562` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-delivery-run`; entry evidence not used: `no-delivery-run`); not recorded for reuse (`no-delivery-run`).

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (78):

```text
CHANGELOG.md
docs/LIMITS.md
docs/PRECISION.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/output.md
packages/action/dist/index.js
packages/cli/test/ac-vendored-marker-cli.test.ts
packages/core/src/check.ts
packages/core/src/diff/unified.ts
packages/core/src/signals/alwaysTrue.ts
packages/core/src/signals/runnerShadow.ts
packages/core/src/signals/selfComparison.ts
packages/core/src/signals/signalFiles.ts
packages/core/src/signals/testLines.ts
packages/core/src/signals/ti03Aliases.ts
packages/core/src/signals/ti03Exit.ts
packages/core/src/signals/ti04.ts
packages/core/src/signals/ti08.ts
packages/core/src/signals/ti13.ts
packages/core/src/signals/ti16.ts
packages/core/src/signals/wildcardExpected.ts
packages/core/test/ac-long-line-cut.test.ts
packages/core/test/ac-removed-long-line.test.ts
packages/core/test/ac-vendored-marker-exempt.test.ts
packages/core/test/ac-vendored-marker-patterns.test.ts
packages/core/test/check-vendored-exempt.test.ts
packages/core/test/diff-long-line-cut.test.ts
docs/precision/f7-tail-scan/review-ts.csv
fixtures/tail-scan/config-js-name.diff.txt
fixtures/tail-scan/python-alias.diff.txt
fixtures/tail-scan/rename-source-to-test.diff.txt
fixtures/tail-scan/rename-test-to-source.diff.txt
fixtures/tail-scan/test_alias.py.txt
packages/action/test/ac-tail-cap-action.test.ts
packages/cli/test/ac-tail-cap-cli.test.ts
packages/core/src/diff/tailScan.ts
packages/core/src/signals/tailTriggers.ts
packages/core/test/ac-tail-cap-alias.test.ts
packages/core/test/ac-tail-cap-blank-padding.test.ts
packages/core/test/ac-tail-cap-bound.test.ts
packages/core/test/ac-tail-cap-config-files.test.ts
packages/core/test/ac-tail-cap-crossing.test.ts
packages/core/test/ac-tail-cap-docs.test.ts
packages/core/test/ac-tail-cap-extend-call.test.ts
packages/core/test/ac-tail-cap-growth.test.ts
packages/core/test/ac-tail-cap-no-token.test.ts
packages/core/test/ac-tail-cap-open-at-cap.test.ts
packages/core/test/ac-tail-cap-padded-markers.test.ts
packages/core/test/ac-tail-cap-precision.test.ts
packages/core/test/ac-tail-cap-tokens.test.ts
packages/core/test/tail-scan.test.ts
packages/core/test/tail-triggers-readers.test.ts
pharn/features/text-truncated-tail-scan-3/AC-TESTS.lock.json
pharn/features/text-truncated-tail-scan-3/AC-TESTS.md
pharn/features/text-truncated-tail-scan-3/BUILD.md
pharn/features/text-truncated-tail-scan-3/GRILL.a1.md
pharn/features/text-truncated-tail-scan-3/GRILL.md
pharn/features/text-truncated-tail-scan-3/GRILL.r1.a1.md
pharn/features/text-truncated-tail-scan-3/GRILL.r2.a1.md
pharn/features/text-truncated-tail-scan-3/LOOP.md
pharn/features/text-truncated-tail-scan-3/PLAN.a1.md
pharn/features/text-truncated-tail-scan-3/PLAN.md
pharn/features/text-truncated-tail-scan-3/PLAN.r1.a1.md
pharn/features/text-truncated-tail-scan-3/PLAN.r2.a1.md
pharn/features/text-truncated-tail-scan-3/RUN-REPORT.md
pharn/features/text-truncated-tail-scan-3/SPEC.a1.md
pharn/features/text-truncated-tail-scan-3/SPEC.md
pharn/features/text-truncated-tail-scan-3/SUPERVISOR.a1.json
pharn/features/text-truncated-tail-scan-3/cost.json
pharn/features/text-truncated-tail-scan-3/grill-findings.a1.json
pharn/features/text-truncated-tail-scan-3/grill-findings.json
pharn/features/text-truncated-tail-scan-3/grill-findings.r1.a1.json
pharn/features/text-truncated-tail-scan-3/grill-findings.r2.a1.json
pharn/features/text-truncated-tail-scan-3/grill-triage.a1.json
pharn/features/text-truncated-tail-scan-3/grill-triage.json
pharn/features/text-truncated-tail-scan-3/grill-triage.r1.a1.json
pharn/features/text-truncated-tail-scan-3/grill-triage.r2.a1.json
```

declared (53):

```text
packages/core/src/diff/unified.ts
packages/core/src/diff/tailScan.ts
packages/core/src/signals/tailTriggers.ts
packages/core/src/signals/testLines.ts
packages/core/src/signals/ti03Exit.ts
packages/core/src/signals/ti03Aliases.ts
packages/core/src/signals/ti04.ts
packages/core/src/signals/ti08.ts
packages/core/src/signals/ti13.ts
packages/core/src/signals/ti16.ts
packages/core/src/signals/selfComparison.ts
packages/core/src/signals/alwaysTrue.ts
packages/core/src/signals/wildcardExpected.ts
packages/core/src/signals/runnerShadow.ts
packages/core/src/signals/signalFiles.ts
packages/core/src/check.ts
packages/core/test/tail-scan.test.ts
packages/core/test/tail-triggers-readers.test.ts
fixtures/tail-scan/config-js-name.diff.txt
fixtures/tail-scan/rename-test-to-source.diff.txt
fixtures/tail-scan/rename-source-to-test.diff.txt
fixtures/tail-scan/python-alias.diff.txt
fixtures/tail-scan/test_alias.py.txt
packages/core/test/ac-long-line-cut.test.ts
packages/core/test/ac-removed-long-line.test.ts
packages/core/test/ac-vendored-marker-exempt.test.ts
packages/core/test/ac-vendored-marker-patterns.test.ts
packages/core/test/check-vendored-exempt.test.ts
packages/core/test/diff-long-line-cut.test.ts
packages/cli/test/ac-vendored-marker-cli.test.ts
docs/LIMITS.md
docs/output.md
docs/checks/test-integrity.md
docs/THREAT-MODEL.md
docs/PRECISION.md
docs/precision/f7-tail-scan/review-ts.csv
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-tail-cap-no-token.test.ts
packages/core/test/ac-tail-cap-padded-markers.test.ts
packages/core/test/ac-tail-cap-crossing.test.ts
packages/core/test/ac-tail-cap-alias.test.ts
packages/core/test/ac-tail-cap-open-at-cap.test.ts
packages/core/test/ac-tail-cap-extend-call.test.ts
packages/core/test/ac-tail-cap-bound.test.ts
packages/core/test/ac-tail-cap-config-files.test.ts
packages/core/test/ac-tail-cap-tokens.test.ts
packages/core/test/ac-tail-cap-growth.test.ts
packages/cli/test/ac-tail-cap-cli.test.ts
packages/action/test/ac-tail-cap-action.test.ts
packages/core/test/ac-tail-cap-docs.test.ts
packages/core/test/ac-tail-cap-precision.test.ts
packages/core/test/ac-tail-cap-blank-padding.test.ts
```

escape-exempt (25) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/text-truncated-tail-scan-3/AC-TESTS.lock.json
pharn/features/text-truncated-tail-scan-3/AC-TESTS.md
pharn/features/text-truncated-tail-scan-3/BUILD.md
pharn/features/text-truncated-tail-scan-3/GRILL.a1.md
pharn/features/text-truncated-tail-scan-3/GRILL.md
pharn/features/text-truncated-tail-scan-3/GRILL.r1.a1.md
pharn/features/text-truncated-tail-scan-3/GRILL.r2.a1.md
pharn/features/text-truncated-tail-scan-3/LOOP.md
pharn/features/text-truncated-tail-scan-3/PLAN.a1.md
pharn/features/text-truncated-tail-scan-3/PLAN.md
pharn/features/text-truncated-tail-scan-3/PLAN.r1.a1.md
pharn/features/text-truncated-tail-scan-3/PLAN.r2.a1.md
pharn/features/text-truncated-tail-scan-3/RUN-REPORT.md
pharn/features/text-truncated-tail-scan-3/SPEC.a1.md
pharn/features/text-truncated-tail-scan-3/SPEC.md
pharn/features/text-truncated-tail-scan-3/SUPERVISOR.a1.json
pharn/features/text-truncated-tail-scan-3/cost.json
pharn/features/text-truncated-tail-scan-3/grill-findings.a1.json
pharn/features/text-truncated-tail-scan-3/grill-findings.json
pharn/features/text-truncated-tail-scan-3/grill-findings.r1.a1.json
pharn/features/text-truncated-tail-scan-3/grill-findings.r2.a1.json
pharn/features/text-truncated-tail-scan-3/grill-triage.a1.json
pharn/features/text-truncated-tail-scan-3/grill-triage.json
pharn/features/text-truncated-tail-scan-3/grill-triage.r1.a1.json
pharn/features/text-truncated-tail-scan-3/grill-triage.r2.a1.json
```

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
