import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import {
    splitIntoWords,
    type WordSplitOptionsType,
} from "../utils/words.util.js";
import { joinCaseWords } from "../utils/case-join.util.js";
import type { ToCapitalCaseOptionsType } from "./to-capital-case.type.js";

/**
 * Converts `value` to capital case.
 *
 * Words come from `splitWords`. The input is not changed.
 *
 * @returns The converted string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function toCapitalCase(value: string): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toCapitalCase(
    options: ToCapitalCaseOptionsType,
): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toCapitalCase(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "toCapitalCase",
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
    return joinCaseWords({
        words,
        caseName: "capital",
        locale: resolved.options.locale,
        keepConsecutiveUppercase: false,
    });
}
