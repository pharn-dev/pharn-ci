# GitHub Marketplace listing

The text for the GitHub Marketplace listing of the pharn-ci Action. The docs-contract test checks only its version pin. The Action is listed at <https://github.com/marketplace/actions/pharn-ci> since v0.9.1. Each release is listed by hand: the release workflow creates a draft, and the maintainer publishes it with **Publish this Action to the GitHub Marketplace** ticked (step 4 of [`docs/RELEASING.md`](./RELEASING.md)). A release published without that box can never be listed later, which is why v0.9.0 is not on the Marketplace.

## Name

pharn-ci

## One-line description

A merge gate for agent-written pull requests: diff coverage and test integrity, with no LLM and no account.

## Description

pharn-ci fails the pull request when its new lines are not run by your tests, below the threshold you set, or when it deleted, skipped or loosened a test to go green. A reviewer who is not the author can sign off a test-integrity block with the accept label; a run below its coverage threshold still fails. No LLM, no account, and nothing leaves your CI by default. It reads the lcov or Cobertura file your tests already write.

pharn-ci measures diff coverage: the share of the lines added in a pull request that your own test run covered. It reads the lcov or Cobertura XML file your tests already write, detects the format automatically by default, and can fail the step below an optional, inclusive threshold. Files you list as exclusions are left out of the measurement.

pharn-ci also keeps an inventory of the agent setup files tracked in your repository: the instruction, settings, rules and MCP configuration files of Claude Code, Cursor, GitHub Copilot, Codex, Gemini, Windsurf, Cline and MCP, with a summary of the tools involved. It lists these files by kind.

It also flags a change that weakens the tests, committed secrets in agent configs, stale agent instructions, hidden prompt injections and risky dependencies, and applies an optional org policy.

The result is one sticky comment on the pull request, the job summary, a pass, warn or fail verdict and a Report v2 JSON file. pharn-ci is stateless: it has no telemetry, and it makes no network calls except to the GitHub API and, when the job grants `id-token: write`, one read of the org policy from pharn.dev (`policy: never` turns that off) and the redacted report and run metadata, with the paths of the changed files and the positions of their added lines, as numbers, uploaded to pharn.dev (`upload: never` turns that off). With `dependencies: lookup` (the input, `dependencies.lookup: true` in `.pharn/ci.yml`, or an org policy), it also sends one GET per added unscoped package to `registry.npmjs.org/<name>`, `api.npmjs.org/downloads/point/last-week/<name>` or `pypi.org/pypi/<name>/json`, with the package name in the path and nothing else: no token, no repository name. No other host is called. Never file contents, the text of a diff, coverage files or logs.

## Categories

- Primary: Continuous integration
- Secondary: Testing

## Quick start

```yaml
name: pharn-ci
on: pull_request

permissions:
  contents: read
  pull-requests: write

jobs:
  pharn-ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
      # ...set up your toolchain and run tests with lcov output, e.g. (vitest needs
      # @vitest/coverage-v8 as a dev dependency, or it aborts and writes no report):
      - run: npx vitest run --coverage --coverage.reporter=lcov
      - uses: pharn-dev/pharn-ci@v0.13.0
        with:
          coverage-file: coverage/lcov.info
          threshold: 80
```
