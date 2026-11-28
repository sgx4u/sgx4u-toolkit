import { readEnum } from "../utils/assertions.util.js";
import { describeReceived } from "../utils/describe-received.util.js";
import { getListFormat } from "../utils/intl-cache.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { FormatListOptionsType } from "./format-list.type.js";

/**
 * Formats `values` with `Intl.ListFormat`.
 *
 * An empty list returns an empty string. The input array is not changed.
 *
 * @param options - `values` and the list options.
 * @returns The formatted list, or `undefined` when `options` is not an object.
 * @throws {@link TypeError} When `values` is not an array or an element is not a string.
 * @throws {@link RangeError} When `type` or `style` is unknown.
 */
export function formatList(options: FormatListOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            locale: readLocale(record.locale),
            type: readEnum({
                name: "type",
                value: record.type,
                allowed: ["conjunction", "disjunction", "unit"] as const,
                fallback: "conjunction",
            }),
            style: readEnum({
                name: "style",
                value: record.style,
                allowed: ["long", "short", "narrow"] as const,
                fallback: "long",
            }),
        }),
    });
    if (resolved === undefined) return undefined;
    if (!Array.isArray(resolved.record.values)) {
        throw new TypeError(
            `values must be an array of strings. Received ${describeReceived(resolved.record.values)}.`,
        );
    }

    const values: string[] = [];
    for (const entry of resolved.record.values) {
        if (typeof entry !== "string") {
            throw new TypeError(
                `values must be an array of strings. Received ${describeReceived(entry)}.`,
            );
        }

        values.push(entry);
    }

    if (values.length === 0) return "";

    return getListFormat({
        locale: resolved.options.locale,
        type: resolved.options.type,
        style: resolved.options.style,
    }).format(values);
}
