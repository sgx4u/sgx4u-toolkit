import { getUTCOffset } from "../get-utc-offset/get-utc-offset.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { assertTimeZoneName } from "../utils/time-zone.util.js";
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
        timeZone: firstTimeZone,
        argumentName: "firstTimeZone",
    });
    const second = assertTimeZoneName({
        timeZone: secondTimeZone,
        argumentName: "secondTimeZone",
    });
    const instant =
        at === undefined
            ? resolveNow({ now: undefined })
            : readDateInput({ value: at });
    if (instant === undefined) return undefined;

    const firstOffset = getUTCOffset({ date: instant, timeZone: first });
    const secondOffset = getUTCOffset({ date: instant, timeZone: second });
    if (firstOffset === undefined || secondOffset === undefined) {
        return undefined;
    }

    return firstOffset - secondOffset;
}
