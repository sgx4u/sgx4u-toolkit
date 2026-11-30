import { readAadhaar } from "../utils/read-aadhaar.util.js";

/**
 * Returns a valid Aadhaar number in the UIDAI masked form `XXXX XXXX 1234`.
 *
 * The last four digits stay visible. An invalid number returns `undefined`,
 * so a mask never hides a wrong value. The function never throws.
 *
 * @returns `undefined` when `value` is not a valid Aadhaar number.
 * @example
 * maskAadhaar("234123412346"); // "XXXX XXXX 2346"
 */
export function maskAadhaar(value: unknown): string | undefined {
    const aadhaar = readAadhaar(value);
    if (aadhaar === undefined) return undefined;
    return `XXXX XXXX ${aadhaar.slice(8)}`;
}
