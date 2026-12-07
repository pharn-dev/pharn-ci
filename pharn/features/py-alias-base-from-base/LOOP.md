---
decision: STOP_GREEN_QUICK
iterations: 1
cap: 3
mode: quick
commit: 56c0a906a510ac2ec81ff9e72696c722c95add94
date: 2026-12-07
isolation: {"outcome":"HOST","evidence":["cred:ssh-dir","cred:ssh-agent","cred:gh-hosts","cred:credential-helper","cred:aws-credentials","cred:npmrc-home"],"accepted_host_execution":true}
---

# LOOP — py-alias-base-from-base

- Stages that ran: spec (quick, model-approved), plan, grill (quick, floor stops only), test (test-first), build, scope check, verify. No regress (quick mode).
- Iteration 1: build gate pass; scope check exit 0 (nothing escaped); verify PASS; freshness FRESH; `check-loop.mjs` exit 0, `STOP_GREEN_QUICK`.
- Standing reds: none.
- Pointers: `GRILL.md`, `VERIFY.md`, `PLAN.md`, `BUILD.md`, `AC-TESTS.md`.

## Outcome

- commit: committed pharn-loop/py-alias-base-from-base
- spec: approved by the model
- blocked: none
- ac-tests: test-first

## Not checked in quick mode

- regressions outside the feature: no base comparison ran; the scope check did
- the plan interrogation: `/pharn-grill --quick` ran its two floor stops only
- `RUN-REPORT.md`: not rendered; `cost.json` is

## Handoff

### investigated

Read ti03Aliases.ts, the Python index alias reader (pythonIndexScript.ts `import_aliases`) and the CORE-620 JS/TS split. Ruled out: reading assignment aliases (`skip = pytest.mark.skip`); the index reads top-level import bindings only and the fixture pass-pytest-alias-assignment pins that. Ruled out: making the head side head-only (see decisions).

### learned

Decisions made by the executing session where N1-F4.md was silent or contradicted by the code (the coordinator was messaged and had not answered by the spec stage):

- D1: The must-trigger fixtures use import-form aliases (`import pytest as pt`, `from pytest.mark import skip`), not the assignment form the decisions file names, because the Python index reads no assignment alias and pass-pytest-alias-assignment pins that.
- D2: Only the base side stopped borrowing the head map. The head side with no text still borrows the base map: a pull request controls the size of its own head file (over 512 KiB, or dropped by a cap), so head-only would let it switch its own alias reading off. Head borrowing base can only add matches.
- D3: The literal must-trigger of the decisions file (head adds the alias and the decorator on an existing test) already blocks today, because no removed line can excuse it. The fault needs a removed decorator line that the head's binding reads as the same skip, so the fixtures have the base bind the name to something that is not a skip.
- D4: The skipif form is `warn`, not `block`: TI03 reads every Python `skipif` as conditional and levels are unchanged. This differs from the decisions file's wording.
- D5: The three must-not-trigger cases already hold today, so they are Constraints with fixtures and a pinning test, not acceptance criteria that cannot fail first. With the base dropped, an honest move or respelling of an aliased skip counts as added, as docs/LIMITS.md already says for a refused base.

### next_steps

Review the branch. The coordinator should confirm D2 and D4. Rebase onto origin/main, run `pnpm build`, push and open the PR.
