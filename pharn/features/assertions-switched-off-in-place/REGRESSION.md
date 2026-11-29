# REGRESSION — assertions-switched-off-in-place

base: `33ebb9d574a3bd368042af90bc2daeae82264df2` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `6edc2fdd49496c09ca3c02f79a59547babbf041e70e1d0f32bcb7d9e03bdfe0d`) and its logs agree with this invocation's BASE slots at `33ebb9d574a3bd368042af90bc2daeae82264df2`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (119):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/signals/testPairs.ts
packages/core/src/signals/ti03.ts
packages/core/src/signals/ti03Pairs.ts
packages/core/src/signals/ti06.ts
packages/core/src/signals/ti17.ts
packages/core/src/testIndex/indexTestFile.ts
packages/core/src/testIndex/pythonRaw.ts
packages/core/src/testIndex/types.ts
packages/core/src/testIndex/walk.ts
packages/node-io/src/pythonIndexScript.ts
fixtures/switched-off/ti03-ctx-skip-args/base/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-args/change.diff
fixtures/switched-off/ti03-ctx-skip-args/head/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-existing/base/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-existing/change.diff
fixtures/switched-off/ti03-ctx-skip-existing/head/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-new-test/base/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-new-test/change.diff
fixtures/switched-off/ti03-ctx-skip-new-test/head/src/user.test.ts.txt
fixtures/switched-off/ti03-exit-calls/change.diff
fixtures/switched-off/ti03-exit-edit-and-add/change.diff
fixtures/switched-off/ti03-exit-not-flagged/change.diff
fixtures/switched-off/ti03-mocha-this-skip-existing/base/src/user.test.js.txt
fixtures/switched-off/ti03-mocha-this-skip-existing/change.diff
fixtures/switched-off/ti03-mocha-this-skip-existing/head/src/user.test.js.txt
fixtures/switched-off/ti03-pass-ctx-skip-conditional/base/src/user.test.ts.txt
fixtures/switched-off/ti03-pass-ctx-skip-conditional/change.diff
fixtures/switched-off/ti03-pass-ctx-skip-conditional/head/src/user.test.ts.txt
fixtures/switched-off/ti03-pass-this-skip-conditional/base/src/user.test.js.txt
fixtures/switched-off/ti03-pass-this-skip-conditional/change.diff
fixtures/switched-off/ti03-pass-this-skip-conditional/head/src/user.test.js.txt
fixtures/switched-off/ti06-if-false-plus-assertion/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-false-plus-assertion/change.diff
fixtures/switched-off/ti06-if-false-plus-assertion/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-false/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-false/change.diff
fixtures/switched-off/ti06-if-false/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-falsy-literals/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-falsy-literals/change.diff
fixtures/switched-off/ti06-if-falsy-literals/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-pass-if-platform/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-pass-if-platform/change.diff
fixtures/switched-off/ti06-pass-if-platform/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-py-if-false/base/tests/test_cart.py.txt
fixtures/switched-off/ti06-py-if-false/change.diff
fixtures/switched-off/ti06-py-if-false/head/tests/test_cart.py.txt
fixtures/switched-off/ti06-py-if-falsy-literals/base/tests/test_cart.py.txt
fixtures/switched-off/ti06-py-if-falsy-literals/change.diff
fixtures/switched-off/ti06-py-if-falsy-literals/head/tests/test_cart.py.txt
fixtures/switched-off/ti17-pass-assert-helper/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-assert-helper/change.diff
fixtures/switched-off/ti17-pass-assert-helper/head/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-assert-strict/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-assert-strict/change.diff
fixtures/switched-off/ti17-pass-assert-strict/head/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-name-prefix/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-name-prefix/change.diff
fixtures/switched-off/ti17-pass-name-prefix/head/src/cart.test.ts.txt
fixtures/switched-off/ti17-require-runner-known-fp/base/src/cart.test.js.txt
fixtures/switched-off/ti17-require-runner-known-fp/change.diff
fixtures/switched-off/ti17-require-runner-known-fp/head/src/cart.test.js.txt
fixtures/switched-off/ti17-shadow-global/base/src/cart.test.js.txt
fixtures/switched-off/ti17-shadow-global/change.diff
fixtures/switched-off/ti17-shadow-global/head/src/cart.test.js.txt
fixtures/switched-off/ti17-shadow-imported-names/base/src/a.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/base/src/b.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/base/src/c.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/base/src/d.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/change.diff
fixtures/switched-off/ti17-shadow-imported-names/head/src/a.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/head/src/b.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/head/src/c.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/head/src/d.test.ts.txt
fixtures/switched-off/ti17-shadow-imported/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-shadow-imported/change.diff
fixtures/switched-off/ti17-shadow-imported/head/src/cart.test.ts.txt
packages/core/src/signals/runnerShadow.ts
packages/core/src/signals/ti03Exit.ts
packages/core/src/testIndex/bodySkip.ts
packages/core/src/testIndex/falseCondition.ts
packages/core/src/testIndex/runnerNames.ts
packages/core/test/ac-switched-off-docs.test.ts
packages/core/test/ac-ti03-ctx-skip-existing.test.ts
packages/core/test/ac-ti03-ctx-skip-new-test.test.ts
packages/core/test/ac-ti03-exit-files.test.ts
packages/core/test/ac-ti03-exit-js.test.ts
packages/core/test/ac-ti03-mocha-this-skip-existing.test.ts
packages/core/test/ac-ti06-false-condition-js.test.ts
packages/core/test/ac-ti17-shadow-global.test.ts
packages/core/test/ac-ti17-shadow-imported.test.ts
packages/core/test/switched-off-fixtures.test.ts
packages/core/test/switched-off-growth.test.ts
packages/core/test/switched-off-index.test.ts
packages/core/test/switched-off-ti03-cap.test.ts
packages/node-io/test/ac-ti06-false-condition-py.test.ts
packages/node-io/test/switched-off-python-fixtures.test.ts
pharn/features/assertions-switched-off-in-place/AC-TESTS.lock.json
pharn/features/assertions-switched-off-in-place/AC-TESTS.md
pharn/features/assertions-switched-off-in-place/BUILD.md
pharn/features/assertions-switched-off-in-place/GRILL.md
pharn/features/assertions-switched-off-in-place/GRILL.r1.md
pharn/features/assertions-switched-off-in-place/GRILL.r2.md
pharn/features/assertions-switched-off-in-place/PLAN.md
pharn/features/assertions-switched-off-in-place/PLAN.r1.md
pharn/features/assertions-switched-off-in-place/PLAN.r2.md
pharn/features/assertions-switched-off-in-place/SPEC.md
pharn/features/assertions-switched-off-in-place/SUPERVISOR.json
pharn/features/assertions-switched-off-in-place/grill-findings.json
pharn/features/assertions-switched-off-in-place/grill-findings.r1.json
pharn/features/assertions-switched-off-in-place/grill-findings.r2.json
pharn/features/assertions-switched-off-in-place/grill-triage.json
pharn/features/assertions-switched-off-in-place/grill-triage.r1.json
pharn/features/assertions-switched-off-in-place/grill-triage.r2.json
```

declared (102):

```text
packages/core/src/testIndex/types.ts
packages/core/src/testIndex/falseCondition.ts
packages/core/src/testIndex/bodySkip.ts
packages/core/src/testIndex/runnerNames.ts
packages/core/src/testIndex/walk.ts
packages/core/src/testIndex/indexTestFile.ts
packages/core/src/testIndex/pythonRaw.ts
packages/node-io/src/pythonIndexScript.ts
packages/core/src/signals/testPairs.ts
packages/core/src/signals/ti06.ts
packages/core/src/signals/ti03Pairs.ts
packages/core/src/signals/ti03Exit.ts
packages/core/src/signals/ti03.ts
packages/core/src/signals/runnerShadow.ts
packages/core/src/signals/ti17.ts
packages/core/src/check.ts
packages/core/test/switched-off-fixtures.test.ts
packages/core/test/switched-off-ti03-cap.test.ts
packages/core/test/switched-off-index.test.ts
packages/core/test/switched-off-growth.test.ts
packages/node-io/test/switched-off-python-fixtures.test.ts
fixtures/switched-off/ti06-if-false/change.diff
fixtures/switched-off/ti06-if-false/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-false/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-falsy-literals/change.diff
fixtures/switched-off/ti06-if-falsy-literals/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-falsy-literals/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-false-plus-assertion/change.diff
fixtures/switched-off/ti06-if-false-plus-assertion/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-if-false-plus-assertion/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-pass-if-platform/change.diff
fixtures/switched-off/ti06-pass-if-platform/base/src/cart.test.ts.txt
fixtures/switched-off/ti06-pass-if-platform/head/src/cart.test.ts.txt
fixtures/switched-off/ti06-py-if-false/change.diff
fixtures/switched-off/ti06-py-if-false/base/tests/test_cart.py.txt
fixtures/switched-off/ti06-py-if-false/head/tests/test_cart.py.txt
fixtures/switched-off/ti06-py-if-falsy-literals/change.diff
fixtures/switched-off/ti06-py-if-falsy-literals/base/tests/test_cart.py.txt
fixtures/switched-off/ti06-py-if-falsy-literals/head/tests/test_cart.py.txt
fixtures/switched-off/ti03-ctx-skip-existing/change.diff
fixtures/switched-off/ti03-ctx-skip-existing/base/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-existing/head/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-args/change.diff
fixtures/switched-off/ti03-ctx-skip-args/base/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-args/head/src/user.test.ts.txt
fixtures/switched-off/ti03-mocha-this-skip-existing/change.diff
fixtures/switched-off/ti03-mocha-this-skip-existing/base/src/user.test.js.txt
fixtures/switched-off/ti03-mocha-this-skip-existing/head/src/user.test.js.txt
fixtures/switched-off/ti03-ctx-skip-new-test/change.diff
fixtures/switched-off/ti03-ctx-skip-new-test/base/src/user.test.ts.txt
fixtures/switched-off/ti03-ctx-skip-new-test/head/src/user.test.ts.txt
fixtures/switched-off/ti03-pass-ctx-skip-conditional/change.diff
fixtures/switched-off/ti03-pass-ctx-skip-conditional/base/src/user.test.ts.txt
fixtures/switched-off/ti03-pass-ctx-skip-conditional/head/src/user.test.ts.txt
fixtures/switched-off/ti03-pass-this-skip-conditional/change.diff
fixtures/switched-off/ti03-pass-this-skip-conditional/base/src/user.test.js.txt
fixtures/switched-off/ti03-pass-this-skip-conditional/head/src/user.test.js.txt
fixtures/switched-off/ti03-exit-calls/change.diff
fixtures/switched-off/ti03-exit-not-flagged/change.diff
fixtures/switched-off/ti03-exit-edit-and-add/change.diff
fixtures/switched-off/ti17-shadow-imported/change.diff
fixtures/switched-off/ti17-shadow-imported/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-shadow-imported/head/src/cart.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/change.diff
fixtures/switched-off/ti17-shadow-imported-names/base/src/a.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/base/src/b.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/base/src/c.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/base/src/d.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/head/src/a.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/head/src/b.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/head/src/c.test.ts.txt
fixtures/switched-off/ti17-shadow-imported-names/head/src/d.test.ts.txt
fixtures/switched-off/ti17-shadow-global/change.diff
fixtures/switched-off/ti17-shadow-global/base/src/cart.test.js.txt
fixtures/switched-off/ti17-shadow-global/head/src/cart.test.js.txt
fixtures/switched-off/ti17-pass-assert-helper/change.diff
fixtures/switched-off/ti17-pass-assert-helper/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-assert-helper/head/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-name-prefix/change.diff
fixtures/switched-off/ti17-pass-name-prefix/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-name-prefix/head/src/cart.test.ts.txt
fixtures/switched-off/ti17-require-runner-known-fp/change.diff
fixtures/switched-off/ti17-require-runner-known-fp/base/src/cart.test.js.txt
fixtures/switched-off/ti17-require-runner-known-fp/head/src/cart.test.js.txt
fixtures/switched-off/ti17-pass-assert-strict/change.diff
fixtures/switched-off/ti17-pass-assert-strict/base/src/cart.test.ts.txt
fixtures/switched-off/ti17-pass-assert-strict/head/src/cart.test.ts.txt
docs/checks/test-integrity.md
docs/LIMITS.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti06-false-condition-js.test.ts
packages/node-io/test/ac-ti06-false-condition-py.test.ts
packages/core/test/ac-ti03-ctx-skip-existing.test.ts
packages/core/test/ac-ti03-mocha-this-skip-existing.test.ts
packages/core/test/ac-ti03-ctx-skip-new-test.test.ts
packages/core/test/ac-ti17-shadow-imported.test.ts
packages/core/test/ac-ti17-shadow-global.test.ts
packages/core/test/ac-ti03-exit-js.test.ts
packages/core/test/ac-ti03-exit-files.test.ts
packages/core/test/ac-switched-off-docs.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/assertions-switched-off-in-place/AC-TESTS.lock.json
pharn/features/assertions-switched-off-in-place/AC-TESTS.md
pharn/features/assertions-switched-off-in-place/BUILD.md
pharn/features/assertions-switched-off-in-place/GRILL.md
pharn/features/assertions-switched-off-in-place/GRILL.r1.md
pharn/features/assertions-switched-off-in-place/GRILL.r2.md
pharn/features/assertions-switched-off-in-place/PLAN.md
pharn/features/assertions-switched-off-in-place/PLAN.r1.md
pharn/features/assertions-switched-off-in-place/PLAN.r2.md
pharn/features/assertions-switched-off-in-place/SPEC.md
pharn/features/assertions-switched-off-in-place/SUPERVISOR.json
pharn/features/assertions-switched-off-in-place/grill-findings.json
pharn/features/assertions-switched-off-in-place/grill-findings.r1.json
pharn/features/assertions-switched-off-in-place/grill-findings.r2.json
pharn/features/assertions-switched-off-in-place/grill-triage.json
pharn/features/assertions-switched-off-in-place/grill-triage.r1.json
pharn/features/assertions-switched-off-in-place/grill-triage.r2.json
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
