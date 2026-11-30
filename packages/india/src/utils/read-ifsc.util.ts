import type { ParsedIFSCType } from "../parse-ifsc/parse-ifsc.type.js";

const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/**
 * Returns the uppercase IFSC parts, or `undefined` when `value` is not
 * four letters, the digit `0`, and six alphanumerics.
 */
export function readIFSC(value: unknown): ParsedIFSCType | undefined {
    if (typeof value !== "string") return undefined;

    const ifsc = value.trim().toUpperCase();
    if (!ifscPattern.test(ifsc)) return undefined;

    return {
        IFSC: ifsc,
        bankCode: ifsc.slice(0, 4),
        branchCode: ifsc.slice(5),
    };
}
