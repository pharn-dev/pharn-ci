# REGRESSION — text-truncated-blocks-all-files

base: `f974b692cf071de16c618be582da6363036c3e1e` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (28):

```text
CHANGELOG.md
docs/LIMITS.md
docs/checks/test-integrity.md
docs/output.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/report.ts
packages/core/src/signals/signalFiles.ts
packages/core/test/ac-text-truncated.test.ts
packages/core/test/ac-unreadable-fails-level-table.test.ts
packages/core/test/ac-cut-blocks-all-files-docs.test.ts
packages/core/test/ac-cut-blocks-all-files.test.ts
pharn/features/text-truncated-blocks-all-files/AC-TESTS.lock.json
pharn/features/text-truncated-blocks-all-files/AC-TESTS.md
pharn/features/text-truncated-blocks-all-files/BUILD.md
pharn/features/text-truncated-blocks-all-files/GRILL.md
pharn/features/text-truncated-blocks-all-files/GRILL.r1.md
pharn/features/text-truncated-blocks-all-files/GRILL.r2.md
pharn/features/text-truncated-blocks-all-files/PLAN.md
pharn/features/text-truncated-blocks-all-files/PLAN.r1.md
pharn/features/text-truncated-blocks-all-files/PLAN.r2.md
pharn/features/text-truncated-blocks-all-files/SPEC.md
pharn/features/text-truncated-blocks-all-files/grill-findings.json
pharn/features/text-truncated-blocks-all-files/grill-findings.r1.json
pharn/features/text-truncated-blocks-all-files/grill-findings.r2.json
pharn/features/text-truncated-blocks-all-files/grill-triage.json
pharn/features/text-truncated-blocks-all-files/grill-triage.r1.json
pharn/features/text-truncated-blocks-all-files/grill-triage.r2.json
```

declared (12):

```text
packages/core/src/report.ts
packages/core/src/check.ts
packages/core/src/signals/signalFiles.ts
packages/core/test/ac-unreadable-fails-level-table.test.ts
packages/core/test/ac-text-truncated.test.ts
docs/LIMITS.md
docs/output.md
docs/checks/test-integrity.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-cut-blocks-all-files.test.ts
packages/core/test/ac-cut-blocks-all-files-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/text-truncated-blocks-all-files/AC-TESTS.lock.json
pharn/features/text-truncated-blocks-all-files/AC-TESTS.md
pharn/features/text-truncated-blocks-all-files/BUILD.md
pharn/features/text-truncated-blocks-all-files/GRILL.md
pharn/features/text-truncated-blocks-all-files/GRILL.r1.md
pharn/features/text-truncated-blocks-all-files/GRILL.r2.md
pharn/features/text-truncated-blocks-all-files/PLAN.md
pharn/features/text-truncated-blocks-all-files/PLAN.r1.md
pharn/features/text-truncated-blocks-all-files/PLAN.r2.md
pharn/features/text-truncated-blocks-all-files/SPEC.md
pharn/features/text-truncated-blocks-all-files/grill-findings.json
pharn/features/text-truncated-blocks-all-files/grill-findings.r1.json
pharn/features/text-truncated-blocks-all-files/grill-findings.r2.json
pharn/features/text-truncated-blocks-all-files/grill-triage.json
pharn/features/text-truncated-blocks-all-files/grill-triage.r1.json
pharn/features/text-truncated-blocks-all-files/grill-triage.r2.json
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
