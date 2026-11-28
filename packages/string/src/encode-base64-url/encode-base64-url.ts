import { encodeBase64Bytes, encodeUtf8 } from "../utils/encoding.util.js";

/**
 * Encodes `value` as URL-safe Base64 without padding.
 *
 * The text is encoded as UTF-8 first. The alphabet uses `-` and `_`.
 * A non-string returns `undefined`. The input is not changed.
 */
export function encodeBase64URL(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    return encodeBase64Bytes({ bytes: encodeUtf8(value), urlSafe: true });
}
