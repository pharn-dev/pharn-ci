# REGRESSION — pi01-invisible-chars-2

base: `3019cf9fd40543cfbac78cac541373faab0df081` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `dc9cff0ec7f099ed06c201d881e6df0845df677b13952db47d8a7453c144a5e3`) and its logs agree with this invocation's BASE slots at `3019cf9fd40543cfbac78cac541373faab0df081`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (30):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/prompt-injection.md
packages/action/dist/index.js
packages/core/src/injection/unicode.ts
fixtures/injection/pi01-default-ignorable-clean.diff.txt
fixtures/injection/pi01-default-ignorable-trigger.diff.txt
packages/core/test/ac-pi01di-always.test.ts
packages/core/test/ac-pi01di-check.test.ts
packages/core/test/ac-pi01di-docs.test.ts
packages/core/test/ac-pi01di-growth.test.ts
packages/core/test/ac-pi01di-hangul-jamo.test.ts
packages/core/test/ac-pi01di-variation-selectors.test.ts
pharn/features/pi01-invisible-chars-2/AC-TESTS.lock.json
pharn/features/pi01-invisible-chars-2/AC-TESTS.md
pharn/features/pi01-invisible-chars-2/BUILD.md
pharn/features/pi01-invisible-chars-2/GRILL.md
pharn/features/pi01-invisible-chars-2/GRILL.r1.md
pharn/features/pi01-invisible-chars-2/GRILL.r2.md
pharn/features/pi01-invisible-chars-2/PLAN.md
pharn/features/pi01-invisible-chars-2/PLAN.r1.md
pharn/features/pi01-invisible-chars-2/PLAN.r2.md
pharn/features/pi01-invisible-chars-2/SPEC.md
pharn/features/pi01-invisible-chars-2/grill-findings.json
pharn/features/pi01-invisible-chars-2/grill-findings.r1.json
pharn/features/pi01-invisible-chars-2/grill-findings.r2.json
pharn/features/pi01-invisible-chars-2/grill-triage.json
pharn/features/pi01-invisible-chars-2/grill-triage.r1.json
pharn/features/pi01-invisible-chars-2/grill-triage.r2.json
```

declared (14):

```text
packages/core/src/injection/unicode.ts
fixtures/injection/pi01-default-ignorable-trigger.diff.txt
fixtures/injection/pi01-default-ignorable-clean.diff.txt
docs/LIMITS.md
docs/checks/prompt-injection.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-pi01di-always.test.ts
packages/core/test/ac-pi01di-hangul-jamo.test.ts
packages/core/test/ac-pi01di-variation-selectors.test.ts
packages/core/test/ac-pi01di-check.test.ts
packages/core/test/ac-pi01di-growth.test.ts
packages/core/test/ac-pi01di-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/pi01-invisible-chars-2/AC-TESTS.lock.json
pharn/features/pi01-invisible-chars-2/AC-TESTS.md
pharn/features/pi01-invisible-chars-2/BUILD.md
pharn/features/pi01-invisible-chars-2/GRILL.md
pharn/features/pi01-invisible-chars-2/GRILL.r1.md
pharn/features/pi01-invisible-chars-2/GRILL.r2.md
pharn/features/pi01-invisible-chars-2/PLAN.md
pharn/features/pi01-invisible-chars-2/PLAN.r1.md
pharn/features/pi01-invisible-chars-2/PLAN.r2.md
pharn/features/pi01-invisible-chars-2/SPEC.md
pharn/features/pi01-invisible-chars-2/grill-findings.json
pharn/features/pi01-invisible-chars-2/grill-findings.r1.json
pharn/features/pi01-invisible-chars-2/grill-findings.r2.json
pharn/features/pi01-invisible-chars-2/grill-triage.json
pharn/features/pi01-invisible-chars-2/grill-triage.r1.json
pharn/features/pi01-invisible-chars-2/grill-triage.r2.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 1 -> head exit 0 — pre-existing (already red at base) — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (1): test
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
