import type { ParsedIfscType } from "../parse-ifsc/parse-ifsc.type.js";
import { readAsciiCode } from "./read-ascii-code.util.js";

const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/i;

/**
 * Returns the uppercase IFSC parts, or `undefined` when `value` is not
 * four letters, the digit `0`, and six alphanumerics.
 */
export function readIfsc(value: unknown): ParsedIfscType | undefined {
    const ifsc = readAsciiCode(value, ifscPattern);
    if (ifsc === undefined) return undefined;

    return {
        ifsc: ifsc,
        bankCode: ifsc.slice(0, 4),
        branchCode: ifsc.slice(5),
    };
}
