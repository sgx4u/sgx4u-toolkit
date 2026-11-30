import { getSegmenter } from "../utils/intl-cache.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { SplitSentencesOptionsType } from "./split-sentences.type.js";

/**
 * Splits `value` into sentences with `Intl.Segmenter` and trims each one.
 *
 * Empty segments are dropped. The result is a new array. The input is not changed.
 *
 * @returns The sentences, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function splitSentences(value: string): string[] | undefined;
/** @param options - `value` and an optional `locale`. */
export function splitSentences(
    options: SplitSentencesOptionsType,
): string[] | undefined;
/** @param valueOrOptions - A string, or `value` plus `locale`. */
export function splitSentences(valueOrOptions: unknown): string[] | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "splitSentences",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const sentences: string[] = [];
    for (const segment of getSegmenter({
        granularity: "sentence",
        locale: resolved.options.locale,
    }).segment(resolved.value)) {
        const trimmed = segment.segment.trim();
        if (trimmed.length > 0) sentences.push(trimmed);
    }

    return sentences;
}
