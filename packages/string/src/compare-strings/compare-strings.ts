import { readBoolean, readEnum } from "../utils/assertions.util.js";
import { getCollator } from "../utils/intl-cache.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { CompareStringsOptionsType } from "./compare-strings.type.js";

const sensitivities = ["base", "accent", "case", "variant"] as const;

/**
 * Compares two strings with `Intl.Collator`.
 *
 * The result is -1, 0, or 1. A non-string returns `undefined`, so this is
 * not a drop-in `Array#sort` comparator when an input may be invalid.
 * The inputs are not changed.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `sensitivity` is unknown or `locale` is empty.
 */
export function compareStrings(
    options: CompareStringsOptionsType,
): -1 | 0 | 1 | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "compareStrings",
            }),
            numeric: readBoolean({
                name: "numeric",
                value: record.numeric,
                fallback: false,
                functionName: "compareStrings",
            }),
            sensitivity: readEnum({
                name: "sensitivity",
                value: record.sensitivity,
                allowed: sensitivities,
                fallback: "variant",
                functionName: "compareStrings",
            }),
        }),
    });
    if (
        resolved === undefined ||
        typeof resolved.record.first !== "string" ||
        typeof resolved.record.second !== "string"
    )
        return undefined;
    const compared = getCollator({
        locale: resolved.options.locale,
        sensitivity: resolved.options.sensitivity,
        numeric: resolved.options.numeric,
    }).compare(resolved.record.first, resolved.record.second);

    return compared < 0 ? -1 : compared > 0 ? 1 : 0;
}
