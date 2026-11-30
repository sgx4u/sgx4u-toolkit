import { readDateInput } from "../utils/date-input.util.js";
import {
    isBusinessInstant,
    resolveBusinessCalendar,
} from "../utils/business.util.js";
import type { IsBusinessDayArgumentsType } from "./is-business-day.type.js";

/**
 * Reports whether a date falls on a business day.
 *
 * A business day is a day whose ISO weekday is in `workingDays` and that
 * `holidays` does not match. The default working week is Monday through Friday.
 * A value that is not a real date returns `false`.
 *
 * @throws {@link TypeError} When `workingDays` or `businessHours` has the wrong type.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * isBusinessDay({ date: "2026-11-28T00:00:00Z", timeZone: "UTC" }); // false
 */
export function isBusinessDay({
    date,
    workingDays,
    businessHours,
    holidays,
    timeZone,
}: IsBusinessDayArgumentsType): boolean {
    const resolved = resolveBusinessCalendar({
        functionName: "isBusinessDay",
        workingDays,
        businessHours,
        holidays,
        timeZone,
    });
    const instant = readDateInput({
        functionName: "isBusinessDay",
        value: date,
        timeZone: resolved.timeZone,
    });
    if (instant === undefined) return false;

    return isBusinessInstant({
        functionName: "isBusinessDay",
        epochMilliseconds: instant.getTime(),
        calendar: resolved,
    });
}
