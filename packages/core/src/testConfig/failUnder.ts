import { pyStrip } from "./pyWhitespace.js";
import type { CoverageValue } from "./readCoverage.js";

const isDigit = (code: number): boolean => code >= 0x30 && code <= 0x39;

/** The index after a digit part (`digit (["_"] digit)*`) that starts at `from`, or `from` when there is none. */
function digitPart(text: string, from: number): number {
  if (!isDigit(text.charCodeAt(from))) return from;
  let i = from + 1;
  for (;;) {
    const code = text.charCodeAt(i);
    if (isDigit(code)) i++;
    else if (code === 0x5f && isDigit(text.charCodeAt(i + 1))) i += 2;
    else return i;
  }
}

/**
 * The number an ASCII decimal text stands for in the forms Python's `float()` accepts, or null: an optional sign;
 * digits with a single `_` between digits; an optional `.` and fraction, or a leading `.` with a fraction; an optional
 * exponent. Scanned by hand. `inf`, `nan`, non-ASCII digits and a non-finite result are null. The caller strips the
 * text with Python's whitespace first.
 */
function decimal(text: string): number | null {
  let i = text[0] === "+" || text[0] === "-" ? 1 : 0;
  const whole = digitPart(text, i);
  if (whole > i) {
    i = whole;
    if (text[i] === ".") i = digitPart(text, i + 1);
  } else {
    if (text[i] !== ".") return null;
    const fraction = digitPart(text, i + 1);
    if (fraction === i + 1) return null;
    i = fraction;
  }
  if (text[i] === "e" || text[i] === "E") {
    let j = i + 1;
    if (text[j] === "+" || text[j] === "-") j++;
    const exponent = digitPart(text, j);
    if (exponent === j) return null;
    i = exponent;
  }
  if (i !== text.length) return null;
  const number = Number(text.replaceAll("_", ""));
  return Number.isFinite(number) ? number : null;
}

/**
 * The `fail_under` a value stands for, or null when it is unreadable. INI text, and a TOML string, are read when
 * their text stripped with Python's whitespace is an ASCII decimal (`decimal`); a TOML number is read as its number if
 * it is finite. A boolean, an opaque value (hex, octal, binary, `inf`, `nan`), any other type and a string that is not
 * an ASCII decimal are unreadable.
 */
export function readFailUnder(value: CoverageValue): number | null {
  switch (value.syntax) {
    case "ini":
      return decimal(pyStrip(value.text));
    case "toml": {
      const inner = value.value;
      if (inner.type === "string") return decimal(pyStrip(inner.value));
      if (inner.type === "number") return Number.isFinite(inner.value) ? inner.value : null;
      return null;
    }
    default:
      throw new Error(`unknown coverage value syntax: ${value satisfies never}`);
  }
}
