import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { assertTimeZoneName, readDateParts } from "../utils/time-zone.util.js";
import type { GetTimeZoneDifferenceArgumentsType } from "./get-time-zone-difference.type.js";

/**
 * Returns how many minutes the first zone is ahead of the second.
 *
 * @returns Minutes, or `undefined` when `at` is not usable. A negative number means the first zone is behind.
 * @throws {@link RangeError} When a zone is unknown.
 * @example
 * getTimeZoneDifference({
 *   firstTimeZone: "Asia/Kolkata",
 *   secondTimeZone: "UTC",
 *   at: "2026-01-01T00:00:00Z",
 * }); // 330
 */
export function getTimeZoneDifference({
    firstTimeZone,
    secondTimeZone,
    at,
}: GetTimeZoneDifferenceArgumentsType): number | undefined {
    const first = assertTimeZoneName({
        functionName: "getTimeZoneDifference",
        timeZone: firstTimeZone,
        argumentName: "firstTimeZone",
    });
    const second = assertTimeZoneName({
        functionName: "getTimeZoneDifference",
        timeZone: secondTimeZone,
        argumentName: "secondTimeZone",
    });
    const instant =
        at === undefined
            ? resolveNow()
            : readDateInput({
                  functionName: "getTimeZoneDifference",
                  value: at,
              });
    if (instant === undefined) return undefined;

    const epochMilliseconds = instant.getTime();
    return (
        readDateParts({ epochMilliseconds, timeZone: first }).offsetMinutes -
        readDateParts({ epochMilliseconds, timeZone: second }).offsetMinutes
    );
}
