import { readUpiId } from "../utils/read-upi-id.util.js";

/**
 * Reports whether `value` has the lenient, low-confidence shape of a UPI ID.
 *
 * One `@`, a local part of 2 to 256 letters, digits, `.`, `-`, or `_`, and
 * a handle of 2 to 64 letters. A handle with a dot is rejected, so an email
 * address is not a UPI ID. This does not match a published NPCI grammar and
 * does not check that the ID exists. A non-string returns `false`. The
 * function never throws.
 *
 * @returns `false` when `value` is not a string or the shape does not match.
 * @example
 * isUpiId("sample.user@oksbi"); // true
 */
export function isUpiId(value: unknown): boolean {
    return readUpiId(value) !== undefined;
}
