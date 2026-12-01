import type { CaseNameType } from "../types/case-name.type.js";
import { readBoolean } from "./assertions.util.js";
import { joinCaseWords } from "./case-join.util.js";
import { readLocale } from "./locale.util.js";
import { readStringCall } from "./read-call.util.js";
import { splitIntoWords, type WordSplitOptionsType } from "./words.util.js";

/**
 * Shared body of the word-based case converters such as `toSnakeCase`.
 *
 * Reads either a bare string or an options object, splits the string into
 * words, and joins them in `caseName`. Each public converter differs only
 * in `caseName`, so it lives here once.
 *
 * @returns The converted string, or `undefined` when the value is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is an empty string.
 */
export function convertCase({
    valueOrOptions,
    caseName,
    functionName,
}: {
    valueOrOptions: unknown;
    caseName: Exclude<CaseNameType, "title" | "sentence">;
    functionName: string;
}): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({ value: record.locale, functionName }),
            keepConsecutiveUppercase: readBoolean({
                name: "keepConsecutiveUppercase",
                value: record.keepConsecutiveUppercase,
                fallback: false,
                functionName,
            }),
            mergeAmbiguousCharacters: readBoolean({
                name: "mergeAmbiguousCharacters",
                value: record.mergeAmbiguousCharacters,
                fallback: false,
                functionName,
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
        caseName,
        locale: resolved.options.locale,
        keepConsecutiveUppercase: resolved.options.keepConsecutiveUppercase,
    });
}
