import { encodeBase64Bytes, encodeUtf8 } from "../utils/encoding.util.js";

/**
 * Encodes `value` as standard Base64.
 *
 * The text is encoded as UTF-8 first. The result uses `+` and `/` and
 * includes `=` padding. A non-string returns `undefined`. The input is
 * not changed.
 */
export function encodeBase64(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    return encodeBase64Bytes({ bytes: encodeUtf8(value), urlSafe: false });
}
