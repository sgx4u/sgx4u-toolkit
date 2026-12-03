import type { ParsedPanType } from "./parse-pan.type.js";
import { readPan } from "../utils/read-pan.util.js";

/**
 * Reads a PAN into its uppercase form and holder type.
 *
 * Lowercase letters are accepted. The fourth character selects the holder.
 * The last letter is not a check digit and is not verified. A non-string
 * or a bad shape returns `undefined`. The function never throws.
 *
 * @returns `undefined` when `value` is not a PAN.
 * @example
 * parsePan("abcpd1234f")?.pan; // "ABCPD1234F"
 */
export function parsePan(value: unknown): ParsedPanType | undefined {
    return readPan(value);
}
