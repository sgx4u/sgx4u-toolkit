import { readBoolean, readRequiredString } from "../utils/assertions.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { foldSearchText } from "../utils/search.util.js";
import type { CountOccurrencesOptionsType } from "./count-occurrences.type.js";

/**
 * Counts how many times `search` occurs in `value`.
 *
 * An empty search returns 0. `overlap` allows matches to share characters.
 * A non-string returns `undefined`. The input is not changed.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function countOccurrences(
    options: CountOccurrencesOptionsType,
): number | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            search: readRequiredString({
                name: "search",
                value: record.search,
                functionName: "countOccurrences",
            }),
            overlap: readBoolean({
                name: "overlap",
                value: record.overlap,
                fallback: false,
                functionName: "countOccurrences",
            }),
            ignoreCase: readBoolean({
                name: "ignoreCase",
                value: record.ignoreCase,
                fallback: false,
                functionName: "countOccurrences",
            }),
            locale: readLocale({
                value: record.locale,
                functionName: "countOccurrences",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const haystack = foldSearchText({
        value: resolved.record.value,
        ignoreCase: resolved.options.ignoreCase,
        locale: resolved.options.locale,
    });
    const needle = foldSearchText({
        value: resolved.options.search,
        ignoreCase: resolved.options.ignoreCase,
        locale: resolved.options.locale,
    });
    if (needle.length === 0) return 0;

    let count = 0;
    let index = 0;
    while (index <= haystack.length - needle.length) {
        if (haystack.startsWith(needle, index)) {
            count += 1;
            index += resolved.options.overlap ? 1 : needle.length;
        } else {
            index += 1;
        }
    }

    return count;
}
