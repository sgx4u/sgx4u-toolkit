import { readAadhaar } from "../utils/read-aadhaar.util.js";

/**
 * Reports whether `value` is a 12-digit Aadhaar number with a valid Verhoeff check digit.
 *
 * The digits may be written together or grouped `4-4-4` with single spaces
 * or single hyphens. The first digit is 2 to 9. A non-string returns
 * `false`. The function never throws.
 *
 * @returns `false` when `value` is not a string or the check digit fails.
 * @example
 * isAadhaar("2341 2341 2346"); // true
 */
export function isAadhaar(value: unknown): boolean {
    return readAadhaar(value) !== undefined;
}
