import type { StringUnitType } from "../types/string-unit.type.js";
import { localeForIntl, type LocaleArgumentType } from "./locale.util.js";
import { splitIntoUnits } from "./units.util.js";

/**
 * Lowercases `value` when `ignoreCase` is set.
 *
 * @param ignoreCase - Whether to fold case.
 */
export function foldSearchText({
    value,
    ignoreCase,
    locale,
}: {
    value: string;
    ignoreCase: boolean;
    locale: LocaleArgumentType | undefined;
}): string {
    if (!ignoreCase) return value;

    return value.toLocaleLowerCase(localeForIntl(locale));
}

/**
 * Converts a unit index to a code-unit index.
 *
 * @param index - Negative values are already resolved by the caller.
 * @param locale - Locale for graphemes.
 */
export function unitIndexToCodeUnit({
    value,
    index,
    unit,
    locale,
}: {
    value: string;
    index: number;
    unit: StringUnitType;
    locale?: LocaleArgumentType | undefined;
}): number {
    if (unit === "codeUnit") return Math.min(Math.max(index, 0), value.length);

    const units = splitIntoUnits({ value, unit, locale });
    const clamped = Math.min(Math.max(index, 0), units.length);
    return units.slice(0, clamped).join("").length;
}
