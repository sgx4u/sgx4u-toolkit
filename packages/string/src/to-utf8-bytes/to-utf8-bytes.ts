import { encodeUtf8 } from "../utils/encoding.util.js";

/**
 * Encodes `value` as UTF-8 bytes.
 *
 * A non-string returns `undefined`. The input is not changed. The result
 * is a new `Uint8Array`.
 */
export function toUTF8Bytes(value: unknown): Uint8Array | undefined {
    if (typeof value !== "string") return undefined;

    return encodeUtf8(value);
}
