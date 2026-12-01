import type { IntervalType } from "../types/interval.type.js";
import {
    fiscalStartCalendarYear,
    readFiscalSettings,
} from "../utils/fiscal.util.js";
import {
    instantFromWallTime,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import type { GetFiscalYearIntervalArgumentsType } from "./get-fiscal-year-interval.type.js";

/**
 * Returns the half-open interval of a fiscal year.
 *
 * The end is the first instant of the next fiscal year.
 *
 * @returns `{ start, end }` in the zone, or `undefined` when `fiscalYear` is not an integer.
 * @throws {@link TypeError} When `fiscalYearStartMonth` is missing.
 * @throws {@link RangeError} When the start month or `timeZone` is not usable.
 * @example
 * getFiscalYearInterval({ fiscalYear: 2027, fiscalYearStartMonth: 4, timeZone: "UTC" })?.start.toISOString(); // "2026-04-01T00:00:00.000Z"
 */
export function getFiscalYearInterval(
    getFiscalYearIntervalArguments: GetFiscalYearIntervalArgumentsType,
): IntervalType | undefined {
    const settings = readFiscalSettings({
        options: getFiscalYearIntervalArguments,
        functionName: "getFiscalYearInterval",
    });
    if (
        typeof getFiscalYearIntervalArguments.fiscalYear !== "number" ||
        !Number.isInteger(getFiscalYearIntervalArguments.fiscalYear)
    ) {
        return undefined;
    }

    const timeZone = resolveTimeZone({
        functionName: "getFiscalYearInterval",
        timeZone: getFiscalYearIntervalArguments.timeZone,
    });
    const startYear = fiscalStartCalendarYear({
        fiscalYear: getFiscalYearIntervalArguments.fiscalYear,
        settings,
    });
    const start = instantFromWallTime({
        functionName: "getFiscalYearInterval",
        parts: {
            year: startYear,
            month: settings.startMonth,
            day: 1,
            hour: 0,
            minute: 0,
            second: 0,
            millisecond: 0,
        },
        timeZone,
        disambiguation: "compatible",
    });
    const end = instantFromWallTime({
        functionName: "getFiscalYearInterval",
        parts: {
            year: startYear + 1,
            month: settings.startMonth,
            day: 1,
            hour: 0,
            minute: 0,
            second: 0,
            millisecond: 0,
        },
        timeZone,
        disambiguation: "compatible",
    });
    return { start: new Date(start), end: new Date(end) };
}
