import type { ParsedGstinType } from "./parse-gstin.type.js";
import { readGstin } from "../utils/read-gstin.util.js";

/**
 * Reads a GSTIN into its state, PAN, entity number, and check character.
 *
 * The value is trimmed and uppercased. Code `25` and code `26` both name
 * Dadra and Nagar Haveli and Daman and Diu. Codes `96` and `99` are
 * rejected. A non-string or a bad check character returns `undefined`.
 * The function never throws.
 *
 * @returns `undefined` when `value` is not a regular GSTIN.
 * @example
 * parseGstin("27ABCPD1234F1ZC")?.stateName; // "Maharashtra"
 */
export function parseGstin(value: unknown): ParsedGstinType | undefined {
    return readGstin(value);
}
