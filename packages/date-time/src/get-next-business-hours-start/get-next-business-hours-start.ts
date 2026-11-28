import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    nextBusinessOpening,
    resolveBusinessCalendar,
} from "../utils/business.util.js";

export type GetNextBusinessHoursStartArgumentsType = BusinessCalendarType & {
    date: DateInputType;
};

/**
 * Returns the date itself when it is inside working hours, otherwise the next opening.
 *
 * @returns A new `Date`, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When 3660 consecutive days have no business day.
 * @example
 * getNextBusinessHoursStart({ date: "2026-11-26T08:00:00Z", timeZone: "UTC" })?.toISOString(); // "2026-11-26T09:00:00.000Z"
 */
export function getNextBusinessHoursStart({
    date,
    workingDays,
    businessHours,
    holidays,
    timeZone,
}: GetNextBusinessHoursStartArgumentsType): Date | undefined {
    const resolved = resolveBusinessCalendar({
        workingDays,
        businessHours,
        holidays,
        timeZone,
    });
    const instant = readDateInput({ value: date, timeZone: resolved.timeZone });
    if (instant === undefined) return undefined;

    return new Date(
        nextBusinessOpening({
            epochMilliseconds: instant.getTime(),
            calendar: resolved,
        }),
    );
}
