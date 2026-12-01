import { getLocaleDatePattern } from "../get-locale-date-pattern/get-locale-date-pattern.js";
import {
    instantFromWallTime,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import { isRealGregorianDay } from "../utils/gregorian.util.js";
import { typeError } from "../utils/error.util.js";
import { assertLocale } from "../utils/locale.util.js";
import type { ParseLocaleDateArgumentsType } from "./parse-locale-date.type.js";

/**
 * Parses a numeric date written the way the locale writes it.
 *
 * Separators may be `/`, `.`, `-`, or a space. Day and month may be one or
 * two digits. The result is midnight in `timeZone`. An impossible day
 * returns `undefined`.
 *
 * @returns A new `Date`, or `undefined` when the text does not match.
 * @throws {@link TypeError} When `value` is not a string.
 * @throws {@link RangeError} When `locale` or `timeZone` is invalid.
 * @example
 * parseLocaleDate({ value: "11/26/2026", locale: "en-US", timeZone: "UTC" })?.toISOString(); // "2026-11-26T00:00:00.000Z"
 */
export function parseLocaleDate({
    value,
    timeZone,
    locale,
}: ParseLocaleDateArgumentsType): Date | undefined {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "parseLocaleDate",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    if (locale !== undefined) {
        assertLocale({ locale: locale, functionName: "parseLocaleDate" });
    }

    const pattern = getLocaleDatePattern({
        style: "short",
        ...(locale !== undefined ? { locale } : {}),
    });
    const fields = readNumericDate({ value, pattern });
    if (
        fields === undefined ||
        !isRealGregorianDay({
            year: fields.year,
            month: fields.month,
            day: fields.day,
        })
    ) {
        return undefined;
    }

    return new Date(
        instantFromWallTime({
            functionName: "parseLocaleDate",
            parts: { ...fields, hour: 0, minute: 0, second: 0, millisecond: 0 },
            timeZone: resolveTimeZone({
                functionName: "parseLocaleDate",
                timeZone,
            }),
            disambiguation: "compatible",
        }),
    );
}

/**
 * @param pattern - A pattern of `dd`, `MM`, `yyyy`, and separators.
 * @returns The calendar fields, or `undefined` when the text does not fit.
 */
function readNumericDate({
    value,
    pattern,
}: {
    value: string;
    pattern: string;
}): { year: number; month: number; day: number } | undefined {
    const separators = /[/.\s-]+/;
    const numbers = value
        .trim()
        .split(separators)
        .filter((number) => number.length > 0);
    const tokens = pattern
        .split(separators)
        .filter((token) => token.length > 0);
    if (numbers.length !== tokens.length) return undefined;

    const fields = { year: 0, month: 0, day: 0 };
    for (let index = 0; index < tokens.length; index += 1) {
        const token = tokens[index] as string;
        if (token !== "yyyy" && token !== "MM" && token !== "dd") {
            if (numbers[index] !== token) return undefined;

            continue;
        }

        const number = Number(numbers[index]);
        if (!Number.isInteger(number)) return undefined;
        if (token === "yyyy") {
            fields.year = number;
        } else if (token === "MM") {
            fields.month = number;
        } else {
            fields.day = number;
        }
    }

    if (fields.year < 1000 || fields.year > 9999) return undefined;

    return fields;
}
