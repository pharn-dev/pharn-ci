# REGRESSION — vendored-marker-exempts-truncation

base: `ca630be666773daa71cd6f33de4369f85b1a675d` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `start-dirty`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (48):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/output.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/diff/unified.ts
packages/core/src/fix/table.ts
packages/core/src/report.ts
packages/core/src/signals/signalFiles.ts
packages/core/test/ac-fix-hints-mapping.test.ts
packages/node-io/src/gatherSources.ts
fixtures/vendored-marker/binary-test.diff.txt
fixtures/vendored-marker/forms.txt
fixtures/vendored-marker/poisoned-prefixed-value.txt
fixtures/vendored-marker/poisoned.txt
fixtures/vendored-marker/this-repo.txt
packages/cli/test/ac-vendored-marker-cli.test.ts
packages/core/src/gitattributes.ts
packages/core/src/signals/vendoredFiles.ts
packages/core/test/ac-removed-long-line.test.ts
packages/core/test/ac-vendored-marker-exempt.test.ts
packages/core/test/ac-vendored-marker-patterns.test.ts
packages/core/test/check-vendored-exempt.test.ts
packages/core/test/diff-added-line-cut.test.ts
packages/core/test/gitattributes-vendored.test.ts
packages/node-io/test/gather-gitattributes.test.ts
pharn/features/generated-files-exempt-truncation/LOOP.md
pharn/features/generated-files-exempt-truncation/RUN-REPORT.md
pharn/features/generated-files-exempt-truncation/SPEC.md
pharn/features/generated-files-exempt-truncation/cost.json
pharn/features/vendored-marker-exempts-truncation/AC-TESTS.lock.json
pharn/features/vendored-marker-exempts-truncation/AC-TESTS.md
pharn/features/vendored-marker-exempts-truncation/BUILD.md
pharn/features/vendored-marker-exempts-truncation/GRILL.md
pharn/features/vendored-marker-exempts-truncation/GRILL.r1.md
pharn/features/vendored-marker-exempts-truncation/GRILL.r2.md
pharn/features/vendored-marker-exempts-truncation/PLAN.md
pharn/features/vendored-marker-exempts-truncation/PLAN.r1.md
pharn/features/vendored-marker-exempts-truncation/PLAN.r2.md
pharn/features/vendored-marker-exempts-truncation/SPEC.md
pharn/features/vendored-marker-exempts-truncation/grill-findings.json
pharn/features/vendored-marker-exempts-truncation/grill-findings.r1.json
pharn/features/vendored-marker-exempts-truncation/grill-findings.r2.json
pharn/features/vendored-marker-exempts-truncation/grill-triage.json
pharn/features/vendored-marker-exempts-truncation/grill-triage.r1.json
pharn/features/vendored-marker-exempts-truncation/grill-triage.r2.json
```

declared (28):

```text
packages/core/src/diff/unified.ts
packages/core/src/signals/signalFiles.ts
packages/core/src/gitattributes.ts
packages/core/src/signals/vendoredFiles.ts
packages/core/src/check.ts
packages/core/src/report.ts
packages/core/src/fix/table.ts
packages/core/test/ac-fix-hints-mapping.test.ts
packages/core/test/gitattributes-vendored.test.ts
packages/core/test/diff-added-line-cut.test.ts
packages/core/test/check-vendored-exempt.test.ts
packages/node-io/src/gatherSources.ts
packages/node-io/test/gather-gitattributes.test.ts
fixtures/vendored-marker/forms.txt
fixtures/vendored-marker/poisoned.txt
fixtures/vendored-marker/poisoned-prefixed-value.txt
fixtures/vendored-marker/this-repo.txt
fixtures/vendored-marker/binary-test.diff.txt
docs/output.md
docs/checks/test-integrity.md
docs/LIMITS.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-vendored-marker-exempt.test.ts
packages/core/test/ac-vendored-marker-patterns.test.ts
packages/core/test/ac-removed-long-line.test.ts
packages/cli/test/ac-vendored-marker-cli.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/vendored-marker-exempts-truncation/AC-TESTS.lock.json
pharn/features/vendored-marker-exempts-truncation/AC-TESTS.md
pharn/features/vendored-marker-exempts-truncation/BUILD.md
pharn/features/vendored-marker-exempts-truncation/GRILL.md
pharn/features/vendored-marker-exempts-truncation/GRILL.r1.md
pharn/features/vendored-marker-exempts-truncation/GRILL.r2.md
pharn/features/vendored-marker-exempts-truncation/PLAN.md
pharn/features/vendored-marker-exempts-truncation/PLAN.r1.md
pharn/features/vendored-marker-exempts-truncation/PLAN.r2.md
pharn/features/vendored-marker-exempts-truncation/SPEC.md
pharn/features/vendored-marker-exempts-truncation/grill-findings.json
pharn/features/vendored-marker-exempts-truncation/grill-findings.r1.json
pharn/features/vendored-marker-exempts-truncation/grill-findings.r2.json
pharn/features/vendored-marker-exempts-truncation/grill-triage.json
pharn/features/vendored-marker-exempts-truncation/grill-triage.r1.json
pharn/features/vendored-marker-exempts-truncation/grill-triage.r2.json
```

already changed when this run began (4) — the run's pre-run snapshot recorded these with exactly the bytes they hold now, so they are reported, NOT counted as this build's escape (a re-run records an earlier run's escape the same way; pre-run-snapshot-core.mjs states the bounds):

```text
pharn/features/generated-files-exempt-truncation/LOOP.md
pharn/features/generated-files-exempt-truncation/RUN-REPORT.md
pharn/features/generated-files-exempt-truncation/SPEC.md
pharn/features/generated-files-exempt-truncation/cost.json
```

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
