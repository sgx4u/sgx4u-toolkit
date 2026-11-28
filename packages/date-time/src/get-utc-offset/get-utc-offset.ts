import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { assertTimeZoneName, readDateParts } from "../utils/time-zone.util.js";

export type GetUTCOffsetArgumentsType = {
    date: DateInputType;
    /** An IANA name or a fixed offset. */
    timeZone: string;
};

/**
 * Returns the offset from UTC, in minutes, for an instant in a zone.
 *
 * The value may include a fraction when the historical offset is not a
 * whole minute. Positive means the zone is ahead of UTC.
 *
 * @returns Minutes east of UTC, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * getUTCOffset({ date: "2024-06-15T12:00:00Z", timeZone: "Asia/Kolkata" }); // 330
 */
export function getUTCOffset({
    date,
    timeZone,
}: GetUTCOffsetArgumentsType): number | undefined {
    const instant = readDateInput({ value: date, timeZone });
    if (instant === undefined) return undefined;

    const zone = assertTimeZoneName({ timeZone, argumentName: "timeZone" });
    return readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    }).offsetMinutes;
}
