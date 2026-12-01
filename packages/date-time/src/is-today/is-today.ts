import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { IsTodayArgumentsType } from "./is-today.type.js";

/**
 * Reports whether a date falls on today's calendar day in a time zone.
 *
 * A value that is not a real date returns `false`.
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
    const zone = resolveTimeZone({ functionName: "isToday", timeZone });
    const resolved = readDateInput({
        functionName: "isToday",
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return false;

    const reference =
        now === undefined
            ? resolveNow()
            : readDateInput({
                  functionName: "isToday",
                  value: now,
                  timeZone: zone,
              });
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
