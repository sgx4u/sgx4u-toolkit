import { readBoolean, readRequiredString } from "../utils/assertions.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { foldSearchText } from "../utils/search.util.js";
import type { IncludesOptionsType } from "./includes.type.js";

/**
 * Reports whether `value` contains `search`.
 *
 * A non-string returns `false`. The input is not changed.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function includes(options: IncludesOptionsType): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            search: readRequiredString({
                name: "search",
                value: record.search,
                functionName: "includes",
            }),
            ignoreCase: readBoolean({
                name: "ignoreCase",
                value: record.ignoreCase,
                fallback: false,
                functionName: "includes",
            }),
            locale: readLocale({
                value: record.locale,
                functionName: "includes",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return false;
    }

    return foldSearchText({
        value: resolved.record.value,
        ignoreCase: resolved.options.ignoreCase,
        locale: resolved.options.locale,
    }).includes(
        foldSearchText({
            value: resolved.options.search,
            ignoreCase: resolved.options.ignoreCase,
            locale: resolved.options.locale,
        }),
    );
}
