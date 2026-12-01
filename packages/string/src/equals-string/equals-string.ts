import { readEnum } from "../utils/assertions.util.js";
import { getCollator } from "../utils/intl-cache.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { EqualsStringOptionsType } from "./equals-string.type.js";

const sensitivities = ["base", "accent", "case", "variant"] as const;

/**
 * Reports whether two strings are equal under `Intl.Collator`.
 *
 * The default sensitivity is `"variant"`, so case and accents both matter.
 * Either argument not being a string returns `false`. The inputs are not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `sensitivity` is unknown or `locale` is empty.
 */
export function equalsString(options: EqualsStringOptionsType): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            sensitivity: readEnum({
                name: "sensitivity",
                value: record.sensitivity,
                allowed: sensitivities,
                fallback: "variant",
                functionName: "equalsString",
            }),
            locale: readLocale({
                value: record.locale,
                functionName: "equalsString",
            }),
        }),
    });
    if (
        resolved === undefined ||
        typeof resolved.record.first !== "string" ||
        typeof resolved.record.second !== "string"
    ) {
        return false;
    }

    return (
        getCollator({
            locale: resolved.options.locale,
            sensitivity: resolved.options.sensitivity,
            numeric: false,
        }).compare(resolved.record.first, resolved.record.second) === 0
    );
}
