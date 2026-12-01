import { localeForIntl, readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { SwapCaseOptionsType } from "./swap-case.type.js";

/**
 * Swaps the case of every cased character in `value`.
 *
 * Characters that are not cased stay as they are. The input is not changed.
 *
 * @returns The swapped string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function swapCase(value: string): string | undefined;
/** @returns The swapped string, or `undefined` when `value` is not a string. */
export function swapCase(options: SwapCaseOptionsType): string | undefined;
/** @returns The swapped string, or `undefined` when `value` is not a string. */
export function swapCase(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "swapCase",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const locales = localeForIntl(resolved.options.locale);
    let swapped = "";
    for (const character of resolved.value) {
        const upper = character.toLocaleUpperCase(locales);
        const lower = character.toLocaleLowerCase(locales);
        if (character === lower && character !== upper) {
            swapped += upper;
        } else if (character === upper && character !== lower) {
            swapped += lower;
        } else {
            swapped += character;
        }
    }

    return swapped;
}
