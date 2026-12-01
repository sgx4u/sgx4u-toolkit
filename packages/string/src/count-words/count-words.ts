import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoWords } from "../utils/words.util.js";
import type { CountWordsOptionsType } from "./count-words.type.js";

/**
 * Counts words with the same split as `splitWords`.
 *
 * An empty string returns 0. The input is not changed.
 *
 * @returns The word count, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function countWords(value: string): number | undefined;
/** @param options - `value` and an optional `locale`. */
export function countWords(options: CountWordsOptionsType): number | undefined;
/** @param valueOrOptions - A string, or `value` plus `locale`. */
export function countWords(valueOrOptions: unknown): number | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "countWords",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const locale = resolved.options.locale;
    return splitIntoWords({
        value: resolved.value,
        options: locale === undefined ? {} : { locale },
    }).length;
}
