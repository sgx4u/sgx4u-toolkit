import { readDateInput } from "../utils/date-input.util.js";
import {
    isInsideWorkingHours,
    resolveBusinessCalendar,
} from "../utils/business.util.js";
import type { IsWithinBusinessHoursArgumentsType } from "./is-within-business-hours.type.js";

/**
 * Reports whether a date is inside working hours on a business day.
 *
 * The default window is 09:00–17:00. The end is excluded. A value that
 * is not a real date returns `false`.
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
        functionName: "isWithinBusinessHours",
        workingDays,
        businessHours,
        holidays,
        timeZone,
    });
    const instant = readDateInput({
        functionName: "isWithinBusinessHours",
        value: date,
        timeZone: resolved.timeZone,
    });
    if (instant === undefined) return false;

    return isInsideWorkingHours({
        functionName: "isWithinBusinessHours",
        epochMilliseconds: instant.getTime(),
        calendar: resolved,
    });
}
