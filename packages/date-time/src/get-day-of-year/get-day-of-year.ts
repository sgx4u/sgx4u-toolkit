import { readDateInput } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import { dayOfYear } from "../utils/week.util.js";
import type { GetDayOfYearArgumentsType } from "./get-day-of-year.type.js";

/**
 * Returns the day of the year, from 1 through 366.
 *
 * @returns The day number in that zone, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * getDayOfYear({ date: "2024-03-01T00:00:00Z", timeZone: "UTC" }); // 61
 */
export function getDayOfYear({
    date,
    timeZone,
}: GetDayOfYearArgumentsType): number | undefined {
    const zone = resolveTimeZone({ functionName: "getDayOfYear", timeZone });
    const instant = readDateInput({
        functionName: "getDayOfYear",
        value: date,
        timeZone: zone,
    });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
    return dayOfYear({ year: parts.year, month: parts.month, day: parts.day });
}
