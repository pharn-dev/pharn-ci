# REGRESSION — ti03-const-alias

base: `9a8158401862e574f03fa00667a5f4a62c2b43ce` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `47eaa85c93dbcb733894bb0bb7a3ce40aab219d3904e99093b6e2fc9e365a9d1`) and its logs agree with this invocation's BASE slots at `9a8158401862e574f03fa00667a5f4a62c2b43ce`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (96):

```text
CHANGELOG.md
docs/LIMITS.md
docs/checks/test-integrity.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/signals/testLines.ts
packages/core/src/signals/testPairs.ts
packages/core/src/signals/ti01.ts
packages/core/src/signals/ti03.ts
packages/core/src/signals/ti03Aliases.ts
packages/core/src/signals/ti03Pairs.ts
packages/core/src/signals/ti04.ts
packages/core/src/testIndex/blocks.ts
packages/core/src/testIndex/indexTestFile.ts
packages/core/src/testIndex/walk.ts
fixtures/test-integrity/TI03/block-const-name-describe-skip/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-describe-skip/change.diff
fixtures/test-integrity/TI03/block-const-name-describe-skip/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-other-binding-removed/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-other-binding-removed/change.diff
fixtures/test-integrity/TI03/block-const-name-other-binding-removed/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-runner-flipped/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-runner-flipped/change.diff
fixtures/test-integrity/TI03/block-const-name-runner-flipped/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skip-member/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skip-member/change.diff
fixtures/test-integrity/TI03/block-const-name-skip-member/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skipif-flipped/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skipif-flipped/change.diff
fixtures/test-integrity/TI03/block-const-name-skipif-flipped/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-suite-kept/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-suite-kept/change.diff
fixtures/test-integrity/TI03/block-const-name-suite-kept/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-bound-twice/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-bound-twice/change.diff
fixtures/test-integrity/TI03/pass-const-name-bound-twice/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-other-binding-added/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-other-binding-added/change.diff
fixtures/test-integrity/TI03/pass-const-name-other-binding-added/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-plain-runner/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-plain-runner/change.diff
fixtures/test-integrity/TI03/pass-const-name-plain-runner/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-same-skip/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-same-skip/change.diff
fixtures/test-integrity/TI03/pass-const-name-same-skip/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/change.diff
fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-unused/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-unused/change.diff
fixtures/test-integrity/TI03/pass-const-name-unused/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/warn-const-name-moved-skipif/base/src/old.test.ts.txt
fixtures/test-integrity/TI03/warn-const-name-moved-skipif/change.diff
fixtures/test-integrity/TI03/warn-const-name-moved-skipif/head/src/new.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-it-only/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-it-only/change.diff
fixtures/test-integrity/TI04/block-const-name-it-only/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-only-member/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-only-member/change.diff
fixtures/test-integrity/TI04/block-const-name-only-member/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-import-bound/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-import-bound/change.diff
fixtures/test-integrity/TI04/pass-const-name-import-bound/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-only-kept/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-only-kept/change.diff
fixtures/test-integrity/TI04/pass-const-name-only-kept/head/src/user.test.ts.txt
packages/core/src/jsTestNames.ts
packages/core/src/testIndex/constAliases.ts
packages/core/test/ac-ti03const-base-side.test.ts
packages/core/test/ac-ti03const-bound-once.test.ts
packages/core/test/ac-ti03const-describe-skip.test.ts
packages/core/test/ac-ti03const-docs.test.ts
packages/core/test/ac-ti03const-it-only.test.ts
packages/core/test/ac-ti03const-name-grammar.test.ts
packages/core/test/ac-ti03const-plain-runner.test.ts
packages/core/test/ac-ti03const-runner-flipped.test.ts
packages/core/test/ac-ti03const-spellings.test.ts
packages/core/test/ac-ti03const-unused.test.ts
packages/core/test/const-aliases.test.ts
packages/core/test/ti03-const-name-fixtures.test.ts
pharn/features/ti03-const-alias/AC-TESTS.lock.json
pharn/features/ti03-const-alias/AC-TESTS.md
pharn/features/ti03-const-alias/BUILD.md
pharn/features/ti03-const-alias/GRILL.md
pharn/features/ti03-const-alias/GRILL.r1.md
pharn/features/ti03-const-alias/GRILL.r2.md
pharn/features/ti03-const-alias/PLAN.md
pharn/features/ti03-const-alias/PLAN.r1.md
pharn/features/ti03-const-alias/PLAN.r2.md
pharn/features/ti03-const-alias/SPEC.md
pharn/features/ti03-const-alias/grill-findings.json
pharn/features/ti03-const-alias/grill-findings.r1.json
pharn/features/ti03-const-alias/grill-findings.r2.json
pharn/features/ti03-const-alias/grill-triage.json
pharn/features/ti03-const-alias/grill-triage.r1.json
pharn/features/ti03-const-alias/grill-triage.r2.json
```

declared (80):

```text
packages/core/src/jsTestNames.ts
packages/core/src/signals/testLines.ts
packages/core/src/testIndex/constAliases.ts
packages/core/src/testIndex/blocks.ts
packages/core/src/testIndex/walk.ts
packages/core/src/testIndex/indexTestFile.ts
packages/core/src/signals/testPairs.ts
packages/core/src/signals/ti01.ts
packages/core/src/signals/ti03Aliases.ts
packages/core/src/signals/ti03.ts
packages/core/src/signals/ti04.ts
packages/core/src/signals/ti03Pairs.ts
packages/core/src/check.ts
fixtures/test-integrity/TI03/block-const-name-describe-skip/change.diff
fixtures/test-integrity/TI03/block-const-name-describe-skip/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-describe-skip/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-runner-flipped/change.diff
fixtures/test-integrity/TI03/block-const-name-runner-flipped/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-runner-flipped/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skip-member/change.diff
fixtures/test-integrity/TI03/block-const-name-skip-member/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skip-member/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-suite-kept/change.diff
fixtures/test-integrity/TI03/block-const-name-suite-kept/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-suite-kept/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skipif-flipped/change.diff
fixtures/test-integrity/TI03/block-const-name-skipif-flipped/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-skipif-flipped/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-other-binding-removed/change.diff
fixtures/test-integrity/TI03/block-const-name-other-binding-removed/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/block-const-name-other-binding-removed/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-plain-runner/change.diff
fixtures/test-integrity/TI03/pass-const-name-plain-runner/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-plain-runner/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-bound-twice/change.diff
fixtures/test-integrity/TI03/pass-const-name-bound-twice/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-bound-twice/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-unused/change.diff
fixtures/test-integrity/TI03/pass-const-name-unused/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-unused/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-same-skip/change.diff
fixtures/test-integrity/TI03/pass-const-name-same-skip/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-same-skip/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/change.diff
fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-skipif-respelled/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-other-binding-added/change.diff
fixtures/test-integrity/TI03/pass-const-name-other-binding-added/base/src/user.test.ts.txt
fixtures/test-integrity/TI03/pass-const-name-other-binding-added/head/src/user.test.ts.txt
fixtures/test-integrity/TI03/warn-const-name-moved-skipif/change.diff
fixtures/test-integrity/TI03/warn-const-name-moved-skipif/base/src/old.test.ts.txt
fixtures/test-integrity/TI03/warn-const-name-moved-skipif/head/src/new.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-it-only/change.diff
fixtures/test-integrity/TI04/block-const-name-it-only/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-it-only/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-only-member/change.diff
fixtures/test-integrity/TI04/block-const-name-only-member/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/block-const-name-only-member/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-only-kept/change.diff
fixtures/test-integrity/TI04/pass-const-name-only-kept/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-only-kept/head/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-import-bound/change.diff
fixtures/test-integrity/TI04/pass-const-name-import-bound/base/src/user.test.ts.txt
fixtures/test-integrity/TI04/pass-const-name-import-bound/head/src/user.test.ts.txt
packages/core/test/ti03-const-name-fixtures.test.ts
packages/core/test/const-aliases.test.ts
docs/LIMITS.md
docs/checks/test-integrity.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti03const-describe-skip.test.ts
packages/core/test/ac-ti03const-it-only.test.ts
packages/core/test/ac-ti03const-spellings.test.ts
packages/core/test/ac-ti03const-runner-flipped.test.ts
packages/core/test/ac-ti03const-plain-runner.test.ts
packages/core/test/ac-ti03const-bound-once.test.ts
packages/core/test/ac-ti03const-name-grammar.test.ts
packages/core/test/ac-ti03const-unused.test.ts
packages/core/test/ac-ti03const-base-side.test.ts
packages/core/test/ac-ti03const-docs.test.ts
```

escape-exempt (16) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti03-const-alias/AC-TESTS.lock.json
pharn/features/ti03-const-alias/AC-TESTS.md
pharn/features/ti03-const-alias/BUILD.md
pharn/features/ti03-const-alias/GRILL.md
pharn/features/ti03-const-alias/GRILL.r1.md
pharn/features/ti03-const-alias/GRILL.r2.md
pharn/features/ti03-const-alias/PLAN.md
pharn/features/ti03-const-alias/PLAN.r1.md
pharn/features/ti03-const-alias/PLAN.r2.md
pharn/features/ti03-const-alias/SPEC.md
pharn/features/ti03-const-alias/grill-findings.json
pharn/features/ti03-const-alias/grill-findings.r1.json
pharn/features/ti03-const-alias/grill-findings.r2.json
pharn/features/ti03-const-alias/grill-triage.json
pharn/features/ti03-const-alias/grill-triage.r1.json
pharn/features/ti03-const-alias/grill-triage.r2.json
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
