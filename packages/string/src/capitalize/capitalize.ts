import { readBoolean } from "../utils/assertions.util.js";
import { localeForIntl, readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { CapitalizeOptionsType } from "./capitalize.type.js";

/**
 * Uppercases the first grapheme of `value`.
 *
 * The rest is lowercased when `restToLowerCase` is true, which is the
 * default. The input is not changed.
 *
 * @returns The capitalized string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function capitalize(value: string): string | undefined;
/** @returns The capitalized string, or `undefined` when `value` is not a string. */
export function capitalize(options: CapitalizeOptionsType): string | undefined;
/** @returns The capitalized string, or `undefined` when `value` is not a string. */
export function capitalize(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            locale: readLocale({
                value: record.locale,
                functionName: "capitalize",
            }),
            restToLowerCase: readBoolean({
                name: "restToLowerCase",
                value: record.restToLowerCase,
                fallback: true,
                functionName: "capitalize",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const locales = localeForIntl(resolved.options.locale);
    const source = resolved.options.restToLowerCase
        ? resolved.value.toLocaleLowerCase(locales)
        : resolved.value;
    const graphemes = splitIntoUnits({
        value: source,
        unit: "grapheme",
        locale: resolved.options.locale,
    });
    const first = graphemes[0];
    if (first === undefined) return source;

    return first.toLocaleUpperCase(locales) + graphemes.slice(1).join("");
}
