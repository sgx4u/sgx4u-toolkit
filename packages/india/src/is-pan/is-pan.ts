import { readPAN } from "../utils/read-pan.util.js";

/**
 * Reports whether `value` is a PAN in the `AAAAA9999A` shape with a known holder type.
 *
 * Lowercase letters are accepted. The last letter is not verified. A
 * non-string returns `false`. The function never throws.
 *
 * @returns `false` when `parsePAN` would return `undefined`.
 * @example
 * isPAN("ABCPD1234F"); // true
 */
export function isPAN(value: unknown): boolean {
    return readPAN(value) !== undefined;
}
