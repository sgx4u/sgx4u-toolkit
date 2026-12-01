import type {
    MonthCalendarDayType,
    MonthCalendarGridType,
    MonthCalendarWeekType,
} from "../types/calendar-grid.type.js";
import {
    addGregorianDays,
    daysInGregorianMonth,
    ISOWeekdayNumber,
} from "../utils/gregorian.util.js";
import {
    instantFromWallTime,
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import type { CreateMonthCalendarGridArgumentsType } from "./create-month-calendar-grid.type.js";

/**
 * Builds the weeks that cover one month, for a calendar UI.
 *
 * Each day is the start of that day in the zone. Leading and trailing
 * days from the neighboring months have `isInMonth: false`. With
 * `fixedWeekCount`, the grid always has six weeks.
 *
 * @returns Four to six weeks, or exactly six when `fixedWeekCount` is `true`, or `undefined` when `year` or `month` is not usable.
 * @throws {@link RangeError} When `weekStartsOn` is invalid or `timeZone` is unusable.
 * @example
 * createMonthCalendarGrid({
 *   year: 2021,
 *   month: 2,
 *   timeZone: "UTC",
 *   weekStartsOn: 1,
 * })?.weeks.length; // 4
 */
export function createMonthCalendarGrid({
    year,
    month,
    weekStartsOn,
    timeZone,
    fixedWeekCount,
}: CreateMonthCalendarGridArgumentsType): MonthCalendarGridType | undefined {
    const yearNumber = readInteger(year);
    const monthNumber = readInteger(month);

    if (
        yearNumber === undefined ||
        monthNumber === undefined ||
        monthNumber < 1 ||
        monthNumber > 12
    ) {
        return undefined;
    }

    const weekStart = resolveWeekStartsOn({
        weekStartsOn: weekStartsOn,
        functionName: "createMonthCalendarGrid",
    });
    const zone = resolveTimeZone({
        functionName: "createMonthCalendarGrid",
        timeZone,
    });
    const firstWeekday = ISOWeekdayNumber({
        year: yearNumber,
        month: monthNumber,
        day: 1,
    });
    const leading = (firstWeekday - weekStart + 7) % 7;
    const length = daysInGregorianMonth({
        year: yearNumber,
        month: monthNumber,
    });
    const weekCount = fixedWeekCount ? 6 : Math.ceil((leading + length) / 7);
    const gridStart = addGregorianDays({
        year: yearNumber,
        month: monthNumber,
        day: 1,
        dayCount: -leading,
    });
    const weeks: MonthCalendarWeekType[] = [];

    for (let weekIndex = 0; weekIndex < weekCount; weekIndex += 1) {
        const days: MonthCalendarDayType[] = [];

        for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
            const calendar = addGregorianDays({
                year: gridStart.year,
                month: gridStart.month,
                day: gridStart.day,
                dayCount: weekIndex * 7 + dayIndex,
            });

            days.push({
                date: new Date(
                    instantFromWallTime({
                        functionName: "createMonthCalendarGrid",
                        parts: {
                            year: calendar.year,
                            month: calendar.month,
                            day: calendar.day,
                            hour: 0,
                            minute: 0,
                            second: 0,
                            millisecond: 0,
                        },
                        timeZone: zone,
                        disambiguation: "compatible",
                    }),
                ),
                isInMonth:
                    calendar.year === yearNumber &&
                    calendar.month === monthNumber,
            });
        }

        weeks.push({ days });
    }

    return { year: yearNumber, month: monthNumber, weeks };
}

/**
 * @param value - A candidate integer.
 * @returns The value when it is a finite integer, otherwise `undefined`.
 */
function readInteger(value: unknown): number | undefined {
    if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
    if (!Number.isInteger(value)) return undefined;

    return value;
}
