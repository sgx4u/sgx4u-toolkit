import { isFalsy } from "../is-falsy/is-falsy.js";

/**
 * Reports whether `value` is truthy under JavaScript `ToBoolean`.
 *
 * This is the opposite of `isFalsy`. The string `"false"`, a non-empty
 * array, and `new Boolean(false)` are truthy. The function never throws.
 *
 * @example
 * isTruthy("false"); // true
 */
export function isTruthy(value: unknown): boolean {
    return !isFalsy(value);
}
