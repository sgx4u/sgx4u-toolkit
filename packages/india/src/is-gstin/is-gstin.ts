import { readGSTIN } from "../utils/read-gstin.util.js";

/**
 * Reports whether `value` is a 15-character GSTIN with a valid PAN and check character.
 *
 * Lowercase letters are accepted. A UIN or non-resident number that is
 * not the regular shape returns `false`. TDS and TCS numbers that use
 * the regular shape return `true`, because that shape has no separate
 * marker for them. A non-string returns `false`. The function never throws.
 *
 * @returns `false` when `parseGSTIN` would return `undefined`.
 * @example
 * isGSTIN("27ABCPD1234F1ZC"); // true
 */
export function isGSTIN(value: unknown): boolean {
    return readGSTIN(value) !== undefined;
}
