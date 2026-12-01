import { readEnum } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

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
            locale: readLocale({
                value: record.locale,
                functionName: "formatList",
            }),
            type: readEnum({
                name: "type",
                value: record.type,
                allowed: ["conjunction", "disjunction", "unit"] as const,
                fallback: "conjunction",
                functionName: "formatList",
            }),
            style: readEnum({
                name: "style",
                value: record.style,
                allowed: ["long", "short", "narrow"] as const,
                fallback: "long",
                functionName: "formatList",
            }),
        }),
    });
    if (resolved === undefined) return undefined;
    if (!Array.isArray(resolved.record.values)) {
        throw new TypeError(
            formatExpectedError(
                "formatList",
                "values",
                "an array of strings",
                resolved.record.values,
            ),
        );
    }

    const values: string[] = [];
    for (let index = 0; index < resolved.record.values.length; index += 1) {
        const entry = resolved.record.values[index];
        if (typeof entry !== "string") {
            throw new TypeError(
                formatExpectedError(
                    "formatList",
                    `values[${index}]`,
                    "a string",
                    entry,
                ),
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
