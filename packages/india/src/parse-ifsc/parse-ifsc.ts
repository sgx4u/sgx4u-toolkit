import type { ParsedIFSCType } from "./parse-ifsc.type.js";
import { readIFSC } from "../utils/read-ifsc.util.js";

/**
 * Reads an IFSC into its bank code and branch code.
 *
 * The value is trimmed and uppercased. The fifth character must be the
 * digit `0`. A non-string returns `undefined`. The function never throws.
 *
 * @returns `undefined` when `value` is not an IFSC.
 * @example
 * parseIFSC("abcd0123456")?.bankCode; // "ABCD"
 */
export function parseIFSC(value: unknown): ParsedIFSCType | undefined {
    return readIFSC(value);
}
