import { localeForIntl, readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { UncapitalizeOptionsType } from "./uncapitalize.type.js";

/**
 * Lowercases the first grapheme of `value` and leaves the rest unchanged.
 *
 * The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function uncapitalize(value: string): string | undefined;
/** @returns The new string, or `undefined` when `value` is not a string. */
export function uncapitalize(
    options: UncapitalizeOptionsType,
): string | undefined;
/** @returns The new string, or `undefined` when `value` is not a string. */
export function uncapitalize(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "uncapitalize",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const graphemes = splitIntoUnits({
        value: resolved.value,
        unit: "grapheme",
        locale: resolved.options.locale,
    });
    const first = graphemes[0];
    if (first === undefined) return resolved.value;

    return (
        first.toLocaleLowerCase(localeForIntl(resolved.options.locale)) +
        graphemes.slice(1).join("")
    );
}
