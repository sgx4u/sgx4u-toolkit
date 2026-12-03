import { readIfsc } from "../utils/read-ifsc.util.js";

/**
 * Reports whether `value` is an 11-character IFSC.
 *
 * Four letters, the digit `0`, then six alphanumerics. Lowercase letters
 * are accepted. A non-string returns `false`. The function never throws.
 *
 * @returns `false` when `parseIfsc` would return `undefined`.
 * @example
 * isIfsc("ABCD0123456"); // true
 */
export function isIfsc(value: unknown): boolean {
    return readIfsc(value) !== undefined;
}
