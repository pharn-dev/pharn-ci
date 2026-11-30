/**
 * The options coverage.py reads from a config file, by section: the `where` column (section:option) of
 * `CONFIG_FILE_OPTIONS` in coverage.py 7.18.1a0's `coverage/config.py`, read as `7.18.1a0.dev1` from coveragepy `main`
 * with no commit pinned. A file "uses" a section only when it sets one of that section's options (or holds a `[paths]`
 * entry), which is how coverage.py decides a `setup.cfg`, `tox.ini` or `pyproject.toml` is its config file. Used for
 * membership only: nothing classifies an option as meaningful.
 */
export const COVERAGE_OPTIONS: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  [
    "run",
    new Set([
      "branch",
      "command_line",
      "concurrency",
      "context",
      "core",
      "cover_pylib",
      "data_file",
      "debug",
      "debug_file",
      "disable_warnings",
      "dynamic_context",
      "parallel",
      "patch",
      "plugins",
      "relative_files",
      "include",
      "omit",
      "sigterm",
      "source",
      "source_pkgs",
      "source_dirs",
      "timid",
      "_crash",
    ]),
  ],
  [
    "report",
    new Set([
      "exclude_lines",
      "exclude_also",
      "fail_under",
      "format",
      "ignore_errors",
      "include_namespace_packages",
      "partial_branches_always",
      "partial_branches",
      "partial_also",
      "precision",
      "contexts",
      "include",
      "omit",
      "show_missing",
      "skip_covered",
      "skip_empty",
      "sort",
    ]),
  ],
  ["html", new Set(["extra_css", "directory", "skip_covered", "skip_empty", "title", "show_contexts"])],
  ["xml", new Set(["output", "package_depth"])],
  ["json", new Set(["output", "pretty_print", "show_contexts"])],
  ["lcov", new Set(["output", "line_checksums"])],
]);

/** The section name whose entries (any option) also make a file used. */
export const COVERAGE_PATHS_SECTION = "paths";
