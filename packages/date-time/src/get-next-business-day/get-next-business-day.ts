import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    adjacentBusinessDayStart,
    resolveBusinessCalendar,
} from "../utils/business.util.js";

export type GetNextBusinessDayArgumentsType = BusinessCalendarType & {
    date: DateInputType;
};

/**
 * Returns the start of the next business day.
 *
 * The current day is never returned, even when it is a business day.
 *
 * @returns A new `Date` at the start of that day, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When 3660 consecutive days have no business day.
 * @example
 * getNextBusinessDay({ date: "2026-11-27T15:00:00Z", timeZone: "UTC" })?.toISOString(); // "2026-11-30T00:00:00.000Z"
 */
export function getNextBusinessDay({
    date,
    workingDays,
    businessHours,
    holidays,
    timeZone,
}: GetNextBusinessDayArgumentsType): Date | undefined {
    const resolved = resolveBusinessCalendar({
        workingDays,
        businessHours,
        holidays,
        timeZone,
    });
    const instant = readDateInput({ value: date, timeZone: resolved.timeZone });
    if (instant === undefined) return undefined;

    return new Date(
        adjacentBusinessDayStart({
            epochMilliseconds: instant.getTime(),
            direction: 1,
            calendar: resolved,
        }),
    );
}
