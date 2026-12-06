import { COV_FLAG, type CoverageWord } from "./coverageFlags.js";

/**
 * What the coverage words of a test command say about the scope coverage measures: the families switched on, and the
 * values of the flags that include or exclude files. TI10 (a script value) and TI11 (a workflow command) each build
 * one with their own reader and compare a base and a head with the functions below.
 */
export interface CoverageScope {
  /** A vitest or jest coverage switch is present. */
  jsOn: boolean;
  /** `--cov` is present, bare or with a value. Only `--cov` carries the pytest-cov family, so it is also its carrier. */
  pyOn: boolean;
  /** A js switch, an all-off word or a js scope flag with a value is present. */
  jsCarried: boolean;
  /** Js include flag name to the value texts written for it. */
  include: Map<string, Set<string>>;
  /** `name + "\0" + value` of every include value that is not plain (the js include flags and `--cov`). */
  notPlain: Set<string>;
  /** `--cov` is written with no value. */
  covBare: boolean;
  /** The `--cov` value texts. */
  cov: Set<string>;
  /** `name + "\0" + value` of every exclude value. */
  exclude: Set<string>;
  /** The all-off words as written. */
  allOff: Set<string>;
  /** The `--cov-config` values in the order written. */
  config: string[];
}

export function emptyScope(): CoverageScope {
  return {
    jsOn: false,
    pyOn: false,
    jsCarried: false,
    include: new Map(),
    notPlain: new Set(),
    covBare: false,
    cov: new Set(),
    exclude: new Set(),
    allOff: new Set(),
    config: [],
  };
}

/**
 * Adds one coverage word to a scope. The caller has resolved the value (the text after `=` or the next word) and never
 * passes an empty one; `value` is null for a switch, an all-off word and a bare `--cov`.
 */
export function addCoverageWord(scope: CoverageScope, word: CoverageWord, value: string | null, plain: boolean): void {
  if (word.role === "switch") {
    scope.jsOn = true;
    scope.jsCarried = true;
  } else if (word.role === "all-off") {
    scope.allOff.add(word.word);
    scope.jsCarried = true;
  } else if (word.role === "cov") {
    scope.pyOn = true;
    if (value === null) {
      scope.covBare = true;
    } else {
      scope.cov.add(value);
      if (!plain) scope.notPlain.add(`${COV_FLAG}\0${value}`);
    }
  } else if (value !== null) {
    if (word.role === "include") {
      const values = scope.include.get(word.name) ?? new Set<string>();
      values.add(value);
      scope.include.set(word.name, values);
      scope.jsCarried = true;
      if (!plain) scope.notPlain.add(`${word.name}\0${value}`);
    } else if (word.role === "exclude") {
      scope.exclude.add(`${word.name}\0${value}`);
      scope.jsCarried = true;
    } else {
      scope.config.push(value);
    }
  }
}

/** Whether the words carry a coverage family: a js switch or scope flag, or `--cov`. A lone `--cov-config` does not. */
export const carriesCoverage = (scope: CoverageScope): boolean => scope.jsCarried || scope.pyOn;

/** Whether the head no longer switches on a family the base switched on. */
export const switchesOff = (base: CoverageScope, head: CoverageScope): boolean =>
  (base.jsOn && !head.jsOn) || (base.pyOn && !head.pyOn);

/** Whether two scopes switch on the same set of families. */
export const sameFamilies = (a: CoverageScope, b: CoverageScope): boolean => a.jsOn === b.jsOn && a.pyOn === b.pyOn;

/** The name and value of a `name\0value` entry. */
function splitEntry(entry: string): { name: string; value: string } {
  const at = entry.indexOf("\0");
  return { name: entry.slice(0, at), value: entry.slice(at + 1) };
}

function narrowsJs(base: CoverageScope, head: CoverageScope): boolean {
  for (const [name, values] of head.include) {
    const had = base.include.get(name);
    if (values.size === 0) continue;
    if (had === undefined || had.size === 0) return true;
    for (const value of had) if (!values.has(value)) return true;
  }
  for (const entry of head.notPlain) {
    const { name, value } = splitEntry(entry);
    if (name !== COV_FLAG && base.include.get(name)?.has(value) !== true) return true;
  }
  for (const entry of head.exclude) if (!base.exclude.has(entry)) return true;
  for (const word of head.allOff) if (!base.allOff.has(word)) return true;
  return false;
}

function narrowsPy(base: CoverageScope, head: CoverageScope): boolean {
  if (!head.covBare && head.cov.size > 0) {
    if (base.covBare) return true;
    for (const value of base.cov) if (!head.cov.has(value)) return true;
    for (const entry of head.notPlain) {
      const { name, value } = splitEntry(entry);
      if (name === COV_FLAG && !base.cov.has(value)) return true;
    }
  }
  return head.config.length !== base.config.length || head.config.some((value, i) => value !== base.config[i]);
}

/**
 * Whether the head scope measures less than the base. Only a family the base carries is judged, so a family the base
 * does not carry is adopted and never narrowed. Everything is sets and arrays: the comparison is linear in the two.
 */
export function narrowsScope(base: CoverageScope, head: CoverageScope): boolean {
  return (base.jsCarried && narrowsJs(base, head)) || (base.pyOn && narrowsPy(base, head));
}
