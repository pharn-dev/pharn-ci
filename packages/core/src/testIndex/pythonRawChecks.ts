import { MAX_PYTHON_RAW_ARRAY } from "./pythonTypes.js";

export type Raw = Record<string, unknown>;

/** A raw output that breaks the format. The detail names an entry and a field and never echoes the output. */
export class BadOutput extends Error {
  readonly detail: string;
  constructor(detail: string) {
    super(detail);
    this.detail = detail;
  }
}

export function isObject(value: unknown): value is Raw {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The object has exactly these keys, all its own (so an own `__proto__` is an extra key). */
export function hasExactKeys(value: Raw, keys: readonly string[]): boolean {
  const own = Object.keys(value);
  if (own.length !== keys.length) return false;
  return keys.every((key) => Object.hasOwn(value, key));
}

export function bad(where: string, what: string): never {
  throw new BadOutput(`${where}: ${what}`);
}

export function checkArray(value: unknown, where: string, field: string): unknown[] {
  if (!Array.isArray(value)) return bad(where, `${field} is not an array`);
  if (value.length > MAX_PYTHON_RAW_ARRAY) return bad(where, `${field} is longer than ${MAX_PYTHON_RAW_ARRAY}`);
  return value;
}

export function checkInt(value: unknown, where: string, field: string, min: number): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) return bad(where, `${field} is not an integer`);
  if (value < min) return bad(where, `${field} is below ${min}`);
  return value;
}

export function checkString(value: unknown, where: string, field: string): string {
  if (typeof value !== "string") return bad(where, `${field} is not a string`);
  return value;
}

export function checkBool(value: unknown, where: string, field: string): boolean {
  if (typeof value !== "boolean") return bad(where, `${field} is not a boolean`);
  return value;
}

export function checkKeys(
  value: unknown,
  keys: readonly string[],
  where: string,
  what: string,
  optional: readonly string[] = [],
): Raw {
  if (!isObject(value)) return bad(where, `${what} is not an object`);
  const present = optional.filter((key) => Object.hasOwn(value, key));
  if (!hasExactKeys(value, [...keys, ...present])) return bad(where, `${what} has missing or extra keys`);
  return value;
}
