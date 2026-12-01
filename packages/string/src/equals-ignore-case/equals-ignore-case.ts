import { equalsString } from "../equals-string/equals-string.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { EqualsIgnoreCaseOptionsType } from "./equals-ignore-case.type.js";

/**
 * Reports whether two strings are equal ignoring case.
 *
 * Accents still matter. The collator sensitivity is `"accent"`, which
 * ignores case and keeps accents. A non-string returns `false`.
 *
 * @throws {@link TypeError} When `locale` is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function equalsIgnoreCase(
    options: EqualsIgnoreCaseOptionsType,
): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "equalsIgnoreCase",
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

    const locale = resolved.options.locale;
    return equalsString({
        first: resolved.record.first,
        second: resolved.record.second,
        sensitivity: "accent",
        ...(locale === undefined ? {} : { locale }),
    });
}
