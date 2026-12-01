import type { DatePartsType } from "../types/time.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetDatePartsArgumentsType } from "./get-date-parts.type.js";

/**
 * Returns the wall-clock fields of an instant in a time zone.
 *
 * Months are `1` through `12`. `weekday` is the ISO number, Monday `1`
 * through Sunday `7`. `offsetMinutes` may include a fraction. A date-only
 * string is midnight in the zone.
 *
 * @returns The fields in that zone, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * getDateParts({ date: "2024-06-15T16:00:00.000Z", timeZone: "America/New_York" })?.hour; // 12
 */
export function getDateParts({
    date,
    timeZone,
}: GetDatePartsArgumentsType): DatePartsType | undefined {
    const zone = resolveTimeZone({ functionName: "getDateParts", timeZone });
    const instant = readDateInput({
        functionName: "getDateParts",
        value: date,
        timeZone: zone,
    });
    if (instant === undefined) return undefined;

    return readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
}
