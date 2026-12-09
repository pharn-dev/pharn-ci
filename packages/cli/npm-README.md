# pharn-ci

pharn-ci is a CLI and GitHub Action that checks whether AI coding agents can safely work in a repo: diff coverage of
the change under review, whether the change weakened the tests, committed secrets in agent configs, hidden prompt
injections, risky dependencies, and an inventory of agent setup files.

```sh
npx vitest run --coverage --coverage.reporter=lcov
npx pharn-ci check
```

pharn-ci needs Node 24 or later. It reads your coverage report and the git history of the repository it runs in, and it
makes no network call of its own. The CLI exits 0 on pass or warn, 1 on fail and 2 on a usage or runtime error.

Verify a copy with `npm audit signatures`. A version published by the release workflow carries a provenance
attestation that links the workflow run and the commit; the first version was published by hand and carries none.

- [Source and issues](https://github.com/pharn-dev/pharn-ci)
- [CLI reference](https://github.com/pharn-dev/pharn-ci/blob/main/docs/cli.md)
- [Security policy](https://github.com/pharn-dev/pharn-ci/blob/main/SECURITY.md)
- [License (Apache-2.0)](https://github.com/pharn-dev/pharn-ci/blob/main/LICENSE)
