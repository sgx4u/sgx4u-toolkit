import { readEnum } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { joinTitleCase } from "../utils/case-join.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import {
    splitIntoWords,
    type WordSplitOptionsType,
} from "../utils/words.util.js";
import type { ToTitleCaseOptionsType } from "./to-title-case.type.js";

const styles = ["capitalize-every-word", "apa", "chicago"] as const;

/**
 * Converts `value` to title case.
 *
 * `"capitalize-every-word"` capitalizes every word. `"apa"` and `"chicago"`
 * keep a small-word list lowercase unless the word is first or last.
 * Comparison is case-insensitive in `locale`. The input is not changed.
 *
 * @returns The title, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `style` is unknown or `locale` is empty.
 */
export function toTitleCase(value: string): string | undefined;
/** @returns The title, or `undefined` when `value` is not a string. */
export function toTitleCase(
    options: ToTitleCaseOptionsType,
): string | undefined;
/** @returns The title, or `undefined` when `value` is not a string. */
export function toTitleCase(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => {
            const smallWords = record.smallWords;
            if (smallWords !== undefined && !Array.isArray(smallWords)) {
                throw new TypeError(
                    formatExpectedError(
                        "toTitleCase",
                        "smallWords",
                        "an array of strings",
                        smallWords,
                    ),
                );
            }
            if (Array.isArray(smallWords)) {
                for (let index = 0; index < smallWords.length; index += 1) {
                    if (typeof smallWords[index] !== "string") {
                        throw new TypeError(
                            formatExpectedError(
                                "toTitleCase",
                                `smallWords[${index}]`,
                                "a string",
                                smallWords[index],
                            ),
                        );
                    }
                }
            }

            return {
                locale: readLocale({
                    value: record.locale,
                    functionName: "toTitleCase",
                }),
                style: readEnum({
                    name: "style",
                    value: record.style,
                    allowed: styles,
                    fallback: "capitalize-every-word",
                    functionName: "toTitleCase",
                }),
                smallWords: smallWords as readonly string[] | undefined,
            };
        },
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
    return joinTitleCase({
        words,
        locale: resolved.options.locale,
        style: resolved.options.style,
        smallWords: resolved.options.smallWords,
    });
}
