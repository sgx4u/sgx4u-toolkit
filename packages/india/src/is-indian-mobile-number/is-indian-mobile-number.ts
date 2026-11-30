import { readIndianMobileNumber } from "../utils/read-indian-mobile-number.util.js";

/**
 * Reports whether `value` is an Indian mobile number.
 *
 * Ten digits starting with 6 to 9, with an optional `+91`, `91`, or `0`
 * prefix and optional single spaces or hyphens between groups. A non-string
 * returns `false`. The function never throws.
 *
 * @returns `false` when `normalizeIndianMobileNumber` would return `undefined`.
 * @example
 * isIndianMobileNumber("98765 43210"); // true
 */
export function isIndianMobileNumber(value: unknown): boolean {
    return readIndianMobileNumber(value) !== undefined;
}
