import { rangeError } from "../utils/error.util.js";
import type { GetMonthNamesArgumentsType } from "./get-month-names.type.js";

/**
 * Returns the 12 month names, January first.
 *
 * The names come from `Intl` for a fixed UTC reference year, so the result
 * does not depend on the system zone. `context` chooses the standalone name
 * or the name used inside a date.
 *
 * @throws {@link RangeError} When `width` or `context` is not a known value.
 * @example
 * getMonthNames({ locale: "en-US" })[0]; // "January"
 */
export function getMonthNames(
    getMonthNamesArguments: GetMonthNamesArgumentsType = {},
): string[] {
    const width = getMonthNamesArguments.width ?? "long";
    const context = getMonthNamesArguments.context ?? "standalone";
    if (width !== "long" && width !== "short" && width !== "narrow") {
        throw rangeError({
            argumentName: "width",
            requirement: `"long", "short", or "narrow"`,
            value: width,
        });
    }
    if (context !== "format" && context !== "standalone") {
        throw rangeError({
            argumentName: "context",
            requirement: `"format" or "standalone"`,
            value: context,
        });
    }

    const names: string[] = [];
    for (let month = 0; month < 12; month += 1) {
        names.push(
            monthName({
                locale: getMonthNamesArguments.locale,
                width,
                context,
                date: new Date(Date.UTC(2000, month, 15)),
            }),
        );
    }

    return names;
}

/**
 * The month name for one reference date.
 */
function monthName({
    locale,
    width,
    context,
    date,
}: {
    locale: GetMonthNamesArgumentsType["locale"];
    width: "long" | "short" | "narrow";
    context: "format" | "standalone";
    date: Date;
}): string {
    if (context === "standalone") {
        return new Intl.DateTimeFormat(locale, {
            month: width,
            timeZone: "UTC",
        }).format(date);
    }

    const monthPart = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: width,
        timeZone: "UTC",
    })
        .formatToParts(date)
        .find((part) => part.type === "month");
    if (monthPart === undefined) {
        throw new TypeError(
            `Intl did not return a month name for context "${context}".`,
        );
    }

    return monthPart.value;
}
