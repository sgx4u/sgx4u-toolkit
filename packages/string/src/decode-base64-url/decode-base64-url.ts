import { decodeBase64Bytes, decodeUtf8 } from "../utils/encoding.util.js";

/**
 * Decodes URL-safe Base64 to a string.
 *
 * The alphabet uses `-` and `_`. Padding is rejected. A bad alphabet or a
 * result that is not UTF-8 returns `undefined`. The function does not
 * throw for those inputs. A non-string returns `undefined`. The input is
 * not changed.
 */
export function decodeBase64URL(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    const bytes = decodeBase64Bytes({ value, urlSafe: true });
    if (bytes === undefined) return undefined;

    return decodeUtf8(bytes);
}
