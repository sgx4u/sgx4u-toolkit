import { readPan } from "../utils/read-pan.util.js";

/**
 * Returns a valid PAN with every character masked except the last four.
 *
 * `ABCPD1234F` becomes `XXXXXX234F`. An invalid PAN returns `undefined`,
 * so a mask never hides a wrong value. The function never throws.
 *
 * @returns `undefined` when `value` is not a valid PAN.
 * @example
 * maskPan("abcpd1234f"); // "XXXXXX234F"
 */
export function maskPan(value: unknown): string | undefined {
    const parsed = readPan(value);
    if (parsed === undefined) return undefined;
    return `XXXXXX${parsed.pan.slice(6)}`;
}
