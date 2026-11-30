import { readIndianMobileNumber } from "../utils/read-indian-mobile-number.util.js";

/**
 * Returns an Indian mobile number in the form `+91` and ten digits.
 *
 * `9876543210`, `09876543210`, `919876543210`, and `+91 98765 43210` all
 * become `+919876543210`. Calling it again on that result returns the same
 * string. An invalid value returns `undefined`. The function never throws.
 *
 * @returns `undefined` when `value` is not an Indian mobile number.
 * @example
 * normalizeIndianMobileNumber("098765-43210"); // "+919876543210"
 */
export function normalizeIndianMobileNumber(
    value: unknown,
): string | undefined {
    return readIndianMobileNumber(value);
}
