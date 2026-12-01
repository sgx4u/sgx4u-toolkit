import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import {
    splitIntoWords,
    type WordSplitOptionsType,
} from "../utils/words.util.js";
import { joinSentenceCase } from "../utils/case-join.util.js";
import type { ToSentenceCaseOptionsType } from "./to-sentence-case.type.js";

/**
 * Converts `value` to sentence case.
 *
 * Words come from `splitWords`. The input is not changed.
 *
 * @returns The converted string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function toSentenceCase(value: string): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toSentenceCase(
    options: ToSentenceCaseOptionsType,
): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toSentenceCase(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "toSentenceCase",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const wordOptions: WordSplitOptionsType = {};
    if (resolved.options.locale !== undefined) {
        wordOptions.locale = resolved.options.locale;
    }

    const words = splitIntoWords({
        value: resolved.value,
        options: wordOptions,
    });
    return joinSentenceCase({ words, locale: resolved.options.locale });
}
