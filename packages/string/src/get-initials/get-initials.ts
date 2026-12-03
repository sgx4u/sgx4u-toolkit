import { readInteger } from "../utils/assertions.util.js";
import { localeForIntl, readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import { splitIntoWords } from "../utils/words.util.js";
import type { GetInitialsOptionsType } from "./get-initials.type.js";

/**
 * Returns the first grapheme of each word, sliced to `maximumLength`.
 *
 * @returns The initials, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumLength` is negative or not an integer, or `locale` is empty.
 * @example
 * getInitials("Mary Jane Watson"); // "MJ"
 */
export function getInitials(value: string): string | undefined;
/** @returns The initials, or `undefined` when `value` is not a string. */
export function getInitials(
    options: GetInitialsOptionsType,
): string | undefined;
export function getInitials(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            maximumLength: readInteger({
                name: "maximumLength",
                value: record.maximumLength,
                minimum: 0,
                maximum: undefined,
                fallback: 2,
                functionName: "getInitials",
            }),
            locale: readLocale({
                value: record.locale,
                functionName: "getInitials",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const locale = resolved.options.locale;
    const words =
        locale === undefined
            ? splitIntoWords({ value: resolved.value })
            : splitIntoWords({ value: resolved.value, options: { locale } });
    return words
        .slice(0, resolved.options.maximumLength)
        .map(
            (word) =>
                splitIntoUnits({
                    value: word,
                    unit: "grapheme",
                    locale: resolved.options.locale,
                })[0] as string,
        )
        .join("")
        .toLocaleUpperCase(localeForIntl(resolved.options.locale));
}
