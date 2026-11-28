import type { DateInputType } from "../types/date-input.type.js";
import type { TimeOfDayType } from "../types/time.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";

export type GetTimeOfDayArgumentsType = {
    date: DateInputType;
    /** Zone used to read wall-clock fields. */
    timeZone?: string;
};

/**
 * Returns the wall-clock time of a date in a zone.
 *
 * @returns Hour, minute, second, and millisecond, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * getTimeOfDay({
 *   date: "2026-11-25T22:00:00.000Z",
 *   timeZone: "Asia/Kolkata",
 * }); // { hour: 3, minute: 30, second: 0, millisecond: 0 }
 */
export function getTimeOfDay({
    date,
    timeZone,
}: GetTimeOfDayArgumentsType): TimeOfDayType | undefined {
    const zone = resolveTimeZone({ timeZone });
    const instant = readDateInput({ value: date, timeZone: zone });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
    return {
        hour: parts.hour,
        minute: parts.minute,
        second: parts.second,
        millisecond: parts.millisecond,
    };
}
