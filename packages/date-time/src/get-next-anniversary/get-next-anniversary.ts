import { anniversaryDate } from "../utils/anniversary.util.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import {
    instantFromWallTime,
    readDateParts,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import { readLeapDayPolicy } from "../get-age/get-age.js";
import type { GetNextAnniversaryArgumentsType } from "./get-next-anniversary.type.js";

/**
 * Returns the start of the next anniversary of a date.
 *
 * When today is the anniversary and `includeToday` is `true`, the result
 * is the start of today. A February 29 date uses the common-year policy.
 *
 * @returns A new `Date` at the start of the anniversary day, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When `timeZone` or leap-day policy options are invalid.
 * @example
 * getNextAnniversary({
 *   date: "2000-02-29",
 *   now: "2021-03-01T12:00:00Z",
 *   timeZone: "UTC",
 * })?.toISOString(); // "2021-03-01T00:00:00.000Z"
 */
export function getNextAnniversary({
    date,
    now,
    timeZone,
    leapDayBirthdayInCommonYears,
    includeToday = true,
}: GetNextAnniversaryArgumentsType): Date | undefined {
    const zone = resolveTimeZone({
        functionName: "getNextAnniversary",
        timeZone,
    });
    const instant = readDateInput({
        functionName: "getNextAnniversary",
        value: date,
        timeZone: zone,
    });
    if (instant === undefined) return undefined;

    const reference =
        now === undefined
            ? resolveNow()
            : readDateInput({
                  functionName: "getNextAnniversary",
                  value: now,
                  timeZone: zone,
              });
    if (reference === undefined) return undefined;

    const policy = readLeapDayPolicy(leapDayBirthdayInCommonYears);
    const original = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
    const today = readDateParts({
        epochMilliseconds: reference.getTime(),
        timeZone: zone,
    });
    let year = today.year;
    let anniversary = anniversaryDate({
        birth: original,
        year,
        leapDayBirthday: policy,
    });
    const todayKey = today.year * 10_000 + today.month * 100 + today.day;
    const anniversaryKey =
        anniversary.year * 10_000 + anniversary.month * 100 + anniversary.day;
    if (
        anniversaryKey < todayKey ||
        (anniversaryKey === todayKey && !includeToday)
    ) {
        year += 1;
        anniversary = anniversaryDate({
            birth: original,
            year,
            leapDayBirthday: policy,
        });
    }

    return new Date(
        instantFromWallTime({
            functionName: "getNextAnniversary",
            parts: {
                year: anniversary.year,
                month: anniversary.month,
                day: anniversary.day,
                hour: 0,
                minute: 0,
                second: 0,
                millisecond: 0,
            },
            timeZone: zone,
            disambiguation: "compatible",
        }),
    );
}
