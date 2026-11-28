import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { formatCalendarText } from "../utils/iso.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";

export type FormatISODateArgumentsType = TimeZoneOptionsType & {
    date: DateInputType;
};

/**
 * Formats the calendar date in a time zone as `YYYY-MM-DD`.
 *
 * The date is the wall-clock date in the zone, not the UTC date.
 *
 * @returns The calendar date, or `undefined` when `date` is not a real date.
 * @throws {@link RangeError} When `timeZone` is not a usable zone.
 * @throws {@link TypeError} When `timeZone` is not a string.
 * @example
 * formatISODate({ date: "2026-11-25T22:00:00Z", timeZone: "Asia/Kolkata" }); // "2026-11-26"
 */
export function formatISODate({
    date,
    timeZone,
}: FormatISODateArgumentsType): string | undefined {
    const zone = resolveTimeZone({ timeZone });
    const resolved = readDateInput({ value: date, timeZone: zone });
    if (resolved === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: resolved.getTime(),
        timeZone: zone,
    });
    return formatCalendarText({
        year: parts.year,
        month: parts.month,
        day: parts.day,
    });
}
