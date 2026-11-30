import type { CalendarDateType } from "../types/time.type.js";
import { addGregorianDays } from "../utils/gregorian.util.js";
import { rangeError } from "../utils/error.util.js";
import type { GetEasterSundayArgumentsType } from "./get-easter-sunday.type.js";

/**
 * Returns Easter Sunday as a Gregorian calendar date.
 *
 * Valid for years 1583 through 9999.
 *
 * @returns The month and day of Easter Sunday, or `undefined` when `year` is not in range.
 * @throws {@link RangeError} When `tradition` is unknown.
 * @example
 * getEasterSunday({ year: 2026 }); // { year: 2026, month: 4, day: 5 }
 */
export function getEasterSunday({
    year,
    tradition = "western",
}: GetEasterSundayArgumentsType): CalendarDateType | undefined {
    if (typeof year !== "number" || !Number.isInteger(year)) return undefined;
    if (year < 1583 || year > 9999) return undefined;
    if (tradition !== "western" && tradition !== "orthodox") {
        throw rangeError({
            functionName: "getEasterSunday",
            argumentName: "tradition",
            requirement: `"western" or "orthodox"`,
            value: tradition,
        });
    }

    if (tradition === "orthodox") return orthodoxEaster(year);

    return westernEaster(year);
}

/**
 * Anonymous Gregorian computus.
 *
 * @param year - A year from 1583 through 9999.
 */
function westernEaster(year: number): CalendarDateType {
    const goldenCycleYear = year % 19;
    const century = Math.floor(year / 100);
    const yearInCentury = year % 100;
    const centuryQuarter = Math.floor(century / 4);
    const centuryRemainder = century % 4;
    const moonCorrectionCycle = Math.floor((century + 8) / 25);
    const moonCorrection = Math.floor((century - moonCorrectionCycle + 1) / 3);
    const daysToPaschalFullMoon =
        (19 * goldenCycleYear +
            century -
            centuryQuarter -
            moonCorrection +
            15) %
        30;
    const leapYearQuarter = Math.floor(yearInCentury / 4);
    const leapYearRemainder = yearInCentury % 4;
    const daysToSunday =
        (32 +
            2 * centuryRemainder +
            2 * leapYearQuarter -
            daysToPaschalFullMoon -
            leapYearRemainder) %
        7;
    const lateFullMoonCorrection = Math.floor(
        (goldenCycleYear + 11 * daysToPaschalFullMoon + 22 * daysToSunday) /
            451,
    );
    const month = Math.floor(
        (daysToPaschalFullMoon +
            daysToSunday -
            7 * lateFullMoonCorrection +
            114) /
            31,
    );
    const day =
        ((daysToPaschalFullMoon +
            daysToSunday -
            7 * lateFullMoonCorrection +
            114) %
            31) +
        1;

    return { year, month, day };
}

/**
 * Julian computus, then the Gregorian-Julian difference for that year.
 *
 * @param year - A year from 1583 through 9999.
 */
function orthodoxEaster(year: number): CalendarDateType {
    const leapCycleYear = year % 4;
    const weekCycleYear = year % 7;
    const goldenCycleYear = year % 19;
    const daysToPaschalFullMoon = (19 * goldenCycleYear + 15) % 30;
    const daysToSunday =
        (2 * leapCycleYear + 4 * weekCycleYear - daysToPaschalFullMoon + 34) %
        7;
    const month = Math.floor((daysToPaschalFullMoon + daysToSunday + 114) / 31);
    const day = ((daysToPaschalFullMoon + daysToSunday + 114) % 31) + 1;
    const difference = Math.floor(year / 100) - Math.floor(year / 400) - 2;

    return addGregorianDays({ year, month, day, dayCount: difference });
}
