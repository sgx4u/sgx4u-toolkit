import { readPan } from "../utils/read-pan.util.js";

/**
 * Reports whether `value` is a PAN in the `AAAAA9999A` shape with a known holder type.
 *
 * Lowercase letters are accepted. The last letter is not verified. A
 * non-string returns `false`. The function never throws.
 *
 * @returns `false` when `parsePan` would return `undefined`.
 * @example
 * isPan("ABCPD1234F"); // true
 */
export function isPan(value: unknown): boolean {
    return readPan(value) !== undefined;
}
