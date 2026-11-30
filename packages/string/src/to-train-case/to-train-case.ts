import type { CaseConversionOptionsType } from "../types/case-conversion.type.js";
import { readBoolean } from "../utils/assertions.util.js";
import { joinCaseWords } from "../utils/case-join.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import {
    splitIntoWords,
    type WordSplitOptionsType,
} from "../utils/words.util.js";

/**
 * Converts `value` to train case (`Foo-Bar`), the HTTP header form.
 *
 * Words come from `splitWords`. Separators are removed. The input is not
 * changed. An empty string stays empty.
 *
 * When `keepConsecutiveUppercase` is false, `XMLHttpRequest` becomes a
 * normal capitalisation of each word. When it is true, an acronym such as
 * `XML` or `ID` stays in uppercase in camel, pascal, train, and
 * pascal-snake. Snake, kebab, and constant case lowercase or uppercase
 * every letter, so the flag does not change them.
 *
 * When `mergeAmbiguousCharacters` is false, `v1.2` is `v`, `1`, `2`.
 * When it is true, `V1.2` becomes `v12` in camel case.
 *
 * @returns The converted string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is an empty string.
 */
export function toTrainCase(value: string): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toTrainCase(
    options: CaseConversionOptionsType,
): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toTrainCase(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "toTrainCase",
            }),
            keepConsecutiveUppercase: readBoolean({
                name: "keepConsecutiveUppercase",
                value: record.keepConsecutiveUppercase,
                fallback: false,
                functionName: "toTrainCase",
            }),
            mergeAmbiguousCharacters: readBoolean({
                name: "mergeAmbiguousCharacters",
                value: record.mergeAmbiguousCharacters,
                fallback: false,
                functionName: "toTrainCase",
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

    const words = splitIntoWords({
        value: resolved.value,
        options: wordOptions,
    });
    return joinCaseWords({
        words,
        caseName: "train",
        locale: resolved.options.locale,
        keepConsecutiveUppercase: resolved.options.keepConsecutiveUppercase,
    });
}
