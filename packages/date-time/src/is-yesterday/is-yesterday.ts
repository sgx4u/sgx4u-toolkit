import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { addGregorianDays } from "../utils/gregorian.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";

export type IsYesterdayArgumentsType = {
    date: DateInputType;
    /** The instant to use instead of the current time. */
    now?: DateInputType;
    /** Zone used to read calendar days. */
    timeZone?: string;
};

/**
 * Reports whether a date falls on the calendar day before today.
 *
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * isYesterday({ date: "2026-11-25T00:00:00Z", now: "2026-11-26T00:00:00Z", timeZone: "UTC" }); // true
 */
export function isYesterday({
    date,
    now,
    timeZone,
}: IsYesterdayArgumentsType): boolean {
    const zone = resolveTimeZone({ timeZone });
    const resolved = readDateInput({ value: date, timeZone: zone });
    if (resolved === undefined) return false;

    const reference =
        now === undefined
            ? resolveNow({ now: undefined, timeZone: zone })
            : readDateInput({ value: now, timeZone: zone });
    if (reference === undefined) return false;

    const today = readDateParts({
        epochMilliseconds: reference.getTime(),
        timeZone: zone,
    });
    const target = addGregorianDays({
        year: today.year,
        month: today.month,
        day: today.day,
        dayCount: -1,
    });
    const actual = readDateParts({
        epochMilliseconds: resolved.getTime(),
        timeZone: zone,
    });
    return (
        actual.year === target.year &&
        actual.month === target.month &&
        actual.day === target.day
    );
}
