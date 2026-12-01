import { readLocale, localeForIntl } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { ToUpperCaseOptionsType } from "./to-upper-case.type.js";

/**
 * Returns `value` converted with `toLocaleUpperCase`.
 *
 * The locale is read on each call. The input is not changed.
 *
 * @returns The converted string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function toUpperCase(value: string): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toUpperCase(
    options: ToUpperCaseOptionsType,
): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toUpperCase(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "toUpperCase",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return resolved.value.toLocaleUpperCase(
        localeForIntl(resolved.options.locale),
    );
}
