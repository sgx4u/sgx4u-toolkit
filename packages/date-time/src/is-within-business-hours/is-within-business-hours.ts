import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    isInsideWorkingHours,
    resolveBusinessCalendar,
} from "../utils/business.util.js";

export type IsWithinBusinessHoursArgumentsType = BusinessCalendarType & {
    date: DateInputType;
};

/**
 * Reports whether a date is inside working hours on a business day.
 *
 * The default window is 09:00–17:00. The end is excluded.
 *
 * @throws {@link TypeError} When `workingDays` or `businessHours` has the wrong type.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * isWithinBusinessHours({ date: "2026-11-26T12:00:00Z", timeZone: "UTC" }); // true
 */
export function isWithinBusinessHours({
    date,
    workingDays,
    businessHours,
    holidays,
    timeZone,
}: IsWithinBusinessHoursArgumentsType): boolean {
    const resolved = resolveBusinessCalendar({
        workingDays,
        businessHours,
        holidays,
        timeZone,
    });
    const instant = readDateInput({ value: date, timeZone: resolved.timeZone });
    if (instant === undefined) return false;

    return isInsideWorkingHours({
        epochMilliseconds: instant.getTime(),
        calendar: resolved,
    });
}
