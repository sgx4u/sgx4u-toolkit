import type { TimeZoneTransitionType } from "../types/time-zone.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { rangeError } from "../utils/error.util.js";
import { readInterval } from "../utils/interval.util.js";
import { assertTimeZoneName } from "../utils/time-zone.util.js";
import { transitionsBetween } from "../utils/transition.util.js";
import type { GetTimeZoneTransitionsArgumentsType } from "./get-time-zone-transitions.type.js";

const maximumSpan = 50 * 365.25 * MILLISECONDS_PER_DAY;

/**
 * Returns every offset change inside an interval.
 *
 * @returns The transitions, oldest first.
 * @throws {@link RangeError} When the interval is longer than 50 years, the interval is invalid, or the zone is unknown.
 * @example
 * getTimeZoneTransitions({
 *   interval: {
 *     start: new Date("2024-03-10T00:00:00Z"),
 *     end: new Date("2024-03-11T00:00:00Z"),
 *   },
 *   timeZone: "America/New_York",
 * })[0]?.instant.toISOString(); // "2024-03-10T07:00:00.000Z"
 */
export function getTimeZoneTransitions({
    interval,
    timeZone,
}: GetTimeZoneTransitionsArgumentsType): TimeZoneTransitionType[] {
    const zone = assertTimeZoneName({
        functionName: "getTimeZoneTransitions",
        timeZone,
        argumentName: "timeZone",
    });
    const checked = readInterval({
        functionName: "getTimeZoneTransitions",
        value: interval,
    });
    const start = checked.start.getTime();
    const end = checked.end.getTime();
    if (end - start > maximumSpan) {
        throw rangeError({
            functionName: "getTimeZoneTransitions",
            argumentName: "interval",
            requirement: "at most 50 years",
            value: interval,
        });
    }

    return transitionsBetween({ start, end, timeZone: zone });
}
