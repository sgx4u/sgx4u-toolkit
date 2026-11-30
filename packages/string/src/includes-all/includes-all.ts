import { readBoolean } from "../utils/assertions.util.js";
import { describeReceived } from "../utils/describe-received.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { foldSearchText } from "../utils/search.util.js";
import type { IncludesAllOptionsType } from "./includes-all.type.js";

/**
 * Reports whether `value` contains every string in `searches`.
 *
 * An empty `searches` list returns `true`. A non-string `value` returns
 * `false`. A non-string entry throws. The input is not changed.
 *
 * @throws {@link TypeError} When `searches` is not an array of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function includesAll(options: IncludesAllOptionsType): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            searches: readSearches(record.searches),
            ignoreCase: readBoolean({
                name: "ignoreCase",
                value: record.ignoreCase,
                fallback: false,
            }),
            locale: readLocale(record.locale),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return false;
    }

    const searches = resolved.options.searches;
    if (searches.length === 0) return true;

    const haystack = foldSearchText({
        value: resolved.record.value,
        ignoreCase: resolved.options.ignoreCase,
        locale: resolved.options.locale,
    });

    return searches.every((search) =>
        haystack.includes(
            foldSearchText({
                value: search,
                ignoreCase: resolved.options.ignoreCase,
                locale: resolved.options.locale,
            }),
        ),
    );
}

/**
 * Reads `searches` as an array of strings.
 *
 * @throws {@link TypeError} When `value` is not an array of strings.
 */
function readSearches(value: unknown): readonly string[] {
    if (!Array.isArray(value)) {
        throw new TypeError(
            `searches must be an array of strings. Received ${describeReceived(value)}.`,
        );
    }

    const searches: string[] = [];
    for (const search of value) {
        if (typeof search !== "string") {
            throw new TypeError(
                `searches must be an array of strings. Received ${describeReceived(search)}.`,
            );
        }

        searches.push(search);
    }

    return searches;
}
