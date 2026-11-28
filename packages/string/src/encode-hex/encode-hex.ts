import { encodeHexString } from "../utils/encoding.util.js";

/**
 * Encodes `value` as lowercase hexadecimal.
 *
 * The text is encoded as UTF-8 first. Each byte becomes two digits. A
 * non-string returns `undefined`. The input is not changed.
 */
export function encodeHex(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    return encodeHexString(value);
}
