import { readInteger, readOptionalString } from "../utils/assertions.util.js";
import { encodeUtf8 } from "../utils/encoding.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { TruncateToBytesOptionsType } from "./truncate-to-bytes.type.js";

/**
 * Shortens `value` so its UTF-8 encoding is at most `maximumBytes`.
 *
 * A code point is never split. A grapheme is kept whole when it fits in
 * the remaining bytes. When the next grapheme does not fit, code points
 * from that grapheme are kept while they fit. The omission is measured in
 * UTF-8 bytes as well. The default omission is the ellipsis. The input is
 * not changed.
 *
 * @returns The shortened string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumBytes` is negative or not an integer.
 */
export function truncateToBytes(
    options: TruncateToBytesOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            maximumBytes: readInteger({
                name: "maximumBytes",
                value: record.maximumBytes,
                minimum: 0,
                maximum: undefined,
                functionName: "truncateToBytes",
            }),
            omission:
                readOptionalString({
                    name: "omission",
                    value: record.omission,
                    functionName: "truncateToBytes",
                }) ?? "\u2026",
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    if (encodeUtf8(value).length <= resolved.options.maximumBytes) return value;

    const omissionBytes = encodeUtf8(resolved.options.omission).length;
    if (omissionBytes > resolved.options.maximumBytes) {
        return fitBytes({
            value: resolved.options.omission,
            maximumBytes: resolved.options.maximumBytes,
        });
    }

    return (
        fitBytes({
            value,
            maximumBytes: resolved.options.maximumBytes - omissionBytes,
        }) + resolved.options.omission
    );
}

/** Takes a prefix whose UTF-8 size is at most `maximumBytes`, preferring graphemes. */
function fitBytes({
    value,
    maximumBytes,
}: {
    value: string;
    maximumBytes: number;
}): string {
    if (maximumBytes <= 0) return "";

    let kept = "";
    let keptBytes = 0;
    for (const grapheme of splitIntoUnits({ value, unit: "grapheme" })) {
        const graphemeBytes = encodeUtf8(grapheme).length;
        if (keptBytes + graphemeBytes <= maximumBytes) {
            kept += grapheme;
            keptBytes += graphemeBytes;
            continue;
        }

        for (const character of grapheme) {
            const characterBytes = encodeUtf8(character).length;
            if (keptBytes + characterBytes > maximumBytes) break;

            kept += character;
            keptBytes += characterBytes;
        }

        break;
    }

    return kept;
}
