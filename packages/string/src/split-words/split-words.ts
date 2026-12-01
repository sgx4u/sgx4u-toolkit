import { readBoolean } from "../utils/assertions.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import {
    splitIntoWords,
    type WordSplitOptionsType,
} from "../utils/words.util.js";
import type { SplitWordsOptionsType } from "./split-words.type.js";

/**
 * Splits `value` into words for case conversion.
 *
 * Separators are Unicode punctuation and whitespace. A lowercase letter
 * followed by an uppercase letter starts a word. An uppercase run stays
 * together except the last capital that starts a lowercase word, so
 * `XMLHttpRequest` is `XML`, `Http`, `Request`. Emoji are their own words.
 * A run of letters with no case, including CJK, is one word. An empty
 * string returns an empty array. The input is not changed.
 *
 * When `mergeAmbiguousCharacters` is false, `v1.2` is `v`, `1`, `2`.
 * When it is true, `V1.2` is `V12` and `version2Beta` is `version2`, `Beta`.
 *
 * @returns The words, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function splitWords(value: string): string[] | undefined;
/** @returns The words, or `undefined` when `value` is not a string. */
export function splitWords(
    options: SplitWordsOptionsType,
): string[] | undefined;
/** @returns The words, or `undefined` when `value` is not a string. */
export function splitWords(valueOrOptions: unknown): string[] | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "splitWords",
            }),
            mergeAmbiguousCharacters: readBoolean({
                name: "mergeAmbiguousCharacters",
                value: record.mergeAmbiguousCharacters,
                fallback: false,
                functionName: "splitWords",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const wordOptions: WordSplitOptionsType = {
        mergeAmbiguousCharacters: resolved.options.mergeAmbiguousCharacters,
    };
    if (resolved.options.locale !== undefined) {
        wordOptions.locale = resolved.options.locale;
    }

    return splitIntoWords({ value: resolved.value, options: wordOptions });
}
