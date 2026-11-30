import { readIFSC } from "../utils/read-ifsc.util.js";

/**
 * Reports whether `value` is an 11-character IFSC.
 *
 * Four letters, the digit `0`, then six alphanumerics. Lowercase letters
 * are accepted. A non-string returns `false`. The function never throws.
 *
 * @returns `false` when `parseIFSC` would return `undefined`.
 * @example
 * isIFSC("ABCD0123456"); // true
 */
export function isIFSC(value: unknown): boolean {
    return readIFSC(value) !== undefined;
}
