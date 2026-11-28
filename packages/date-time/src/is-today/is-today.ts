import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";

export type IsTodayArgumentsType = {
    date: DateInputType;
    /** The instant to use instead of the current time. */
    now?: DateInputType;
    /** Zone used to read calendar days. */
    timeZone?: string;
};

/**
 * Reports whether a date falls on today's calendar day in a time zone.
 *
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * isToday({ date: "2026-11-26T23:00:00Z", now: "2026-11-26T01:00:00Z", timeZone: "UTC" }); // true
 */
export function isToday({
    date,
    now,
    timeZone,
}: IsTodayArgumentsType): boolean {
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
    const actual = readDateParts({
        epochMilliseconds: resolved.getTime(),
        timeZone: zone,
    });
    return (
        actual.year === today.year &&
        actual.month === today.month &&
        actual.day === today.day
    );
}
