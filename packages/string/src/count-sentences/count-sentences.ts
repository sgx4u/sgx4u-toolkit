import { splitSentences } from "../split-sentences/split-sentences.js";
import type { CountSentencesOptionsType } from "./count-sentences.type.js";

/**
 * Counts sentences with the same split as `splitSentences`.
 *
 * The input is not changed.
 *
 * @returns The sentence count, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function countSentences(value: string): number | undefined;
/** @param options - `value` and an optional `locale`. */
export function countSentences(
    options: CountSentencesOptionsType,
): number | undefined;
/** @param valueOrOptions - A string, or `value` plus `locale`. */
export function countSentences(valueOrOptions: unknown): number | undefined {
    const sentences = splitSentences(valueOrOptions as string);
    return sentences === undefined ? undefined : sentences.length;
}
