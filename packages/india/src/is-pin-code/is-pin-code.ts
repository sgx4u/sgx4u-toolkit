import { readPINCode } from "../utils/read-pin-code.util.js";

/**
 * Reports whether `value` is a six-digit Indian PIN code.
 *
 * The first digit is 1 to 9. One space may separate the halves, as in
 * `700 001`. The digit check is `isPostalCode` for India. A non-string
 * returns `false`. The function never throws.
 *
 * @returns `false` when `value` is not a PIN code.
 * @example
 * isPINCode("700 001"); // true
 */
export function isPINCode(value: unknown): boolean {
    return readPINCode(value) !== undefined;
}
