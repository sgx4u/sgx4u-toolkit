import { readDateInput } from "../utils/date-input.util.js";
import {
    instantFromWallTime,
    readDateParts,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import type { IsDaylightSavingTimeArgumentsType } from "./is-daylight-saving-time.type.js";

/**
 * Reports whether an instant is in daylight saving time.
 *
 * Daylight saving means the offset is greater than the smaller of the
 * offsets on 1 January and 1 July of that year in the zone. A value that
 * is not a real date returns `false`.
 *
 * @throws {@link RangeError} When `timeZone` is unknown.
 * @example
 * isDaylightSavingTime({
 *   date: "2026-01-15T00:00:00Z",
 *   timeZone: "America/New_York",
 * }); // false
 */
export function isDaylightSavingTime({
    date,
    timeZone,
}: IsDaylightSavingTimeArgumentsType): boolean {
    const zone = resolveTimeZone({
        functionName: "isDaylightSavingTime",
        timeZone,
    });
    const instant = readDateInput({
        functionName: "isDaylightSavingTime",
        value: date,
        timeZone: zone,
    });
    if (instant === undefined) return false;

    const year = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    }).year;
    const january = new Date(
        instantFromWallTime({
            functionName: "isDaylightSavingTime",
            parts: {
                year,
                month: 1,
                day: 1,
                hour: 12,
                minute: 0,
                second: 0,
                millisecond: 0,
            },
            timeZone: zone,
            disambiguation: "compatible",
        }),
    );
    const july = new Date(
        instantFromWallTime({
            functionName: "isDaylightSavingTime",
            parts: {
                year,
                month: 7,
                day: 1,
                hour: 12,
                minute: 0,
                second: 0,
                millisecond: 0,
            },
            timeZone: zone,
            disambiguation: "compatible",
        }),
    );
    const januaryOffset = readDateParts({
        epochMilliseconds: january.getTime(),
        timeZone: zone,
    }).offsetMinutes;
    const julyOffset = readDateParts({
        epochMilliseconds: july.getTime(),
        timeZone: zone,
    }).offsetMinutes;
    const currentOffset = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    }).offsetMinutes;

    const standard = Math.min(januaryOffset, julyOffset);
    return currentOffset > standard;
}
