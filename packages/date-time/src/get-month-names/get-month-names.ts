import { rangeError } from "../utils/error.util.js";
import type { MonthNameOptionsType } from "./get-month-names.type.js";

export type GetMonthNamesArgumentsType = MonthNameOptionsType;

/**
 * Returns the 12 month names, January first.
 *
 * The names come from `Intl` for a fixed UTC reference year, so the result
 * does not depend on the system zone.
 *
 * @throws {@link RangeError} When `width` is not a known length.
 * @example
 * getMonthNames({ locale: "en-US" })[0]; // "January"
 */
export function getMonthNames(
    getMonthNamesArguments: GetMonthNamesArgumentsType = {},
): string[] {
    const width = getMonthNamesArguments.width ?? "long";
    if (width !== "long" && width !== "short" && width !== "narrow") {
        throw rangeError({
            argumentName: "width",
            requirement: `"long", "short", or "narrow"`,
            value: width,
        });
    }

    const names: string[] = [];
    for (let month = 0; month < 12; month += 1) {
        const date = new Date(Date.UTC(2000, month, 15));
        names.push(
            new Intl.DateTimeFormat(getMonthNamesArguments.locale, {
                month: width,
                timeZone: "UTC",
            }).format(date),
        );
    }

    return names;
}
