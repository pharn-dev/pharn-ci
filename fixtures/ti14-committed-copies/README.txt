Inputs for packages/core/test/ti14-committed-copies.test.ts (CORE-426): TI14 decided from the config's committed copies.

base.yml            the config at the merge base: threshold 90 on line 4, exclusions dist/** and src/gen/**
lowered.yml         base.yml with threshold 50
removed.yml         base.yml without its threshold line
emptied.yml         base.yml with an empty `threshold:` on line 4 (no value, so no threshold)
unparseable.yml     threshold 50 and a `coverage.exclude` written as a plain string, which the config refuses
lowered.diff        base.yml to lowered.yml at .pharn/ci.yml, --unified=0
renamed-lowered.diff  a rename from config/pharn.yml onto .pharn/ci.yml that lowers the threshold
decimals-base.yml   threshold 90.50
decimals-head.yml   threshold 080 (a number the config reads as 80)
decimals.diff       decimals-base.yml to decimals-head.yml
mixed-base.yml      coverage.file list and coverage.exclude list with src/gen/** excluded
mixed-head.yml      src/gen/** appended to coverage.file (line 4) and src/legacy/** to coverage.exclude (line 7)
mixed.diff          mixed-base.yml to mixed-head.yml, two one-line hunks
