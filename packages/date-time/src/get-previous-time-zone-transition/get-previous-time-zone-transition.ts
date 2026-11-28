import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneTransitionType } from "../types/time-zone.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { resolveDateInput } from "../utils/date-input.util.js";
import { assertTimeZoneName } from "../utils/time-zone.util.js";
import { transitionsBetween } from "../utils/transition.util.js";

const searchWindow = 2 * 365.25 * MILLISECONDS_PER_DAY;

export type GetPreviousTimeZoneTransitionArgumentsType = {
    /** A transition at this exact instant is not returned. */
    date: DateInputType;
    /** An IANA name or a fixed offset. */
    timeZone: string;
};

/**
 * Returns the previous offset change, searching up to two years back.
 *
 * @returns The transition, or `undefined` when none occurs within two years.
 * @throws {@link RangeError} When the zone is unknown or `date` is not a real date.
 * @example
 * getPreviousTimeZoneTransition({
 *   date: "2024-03-11T00:00:00Z",
 *   timeZone: "America/New_York",
 * })?.instant.toISOString(); // "2024-03-10T07:00:00.000Z"
 */
export function getPreviousTimeZoneTransition({
    date,
    timeZone,
}: GetPreviousTimeZoneTransitionArgumentsType):
    TimeZoneTransitionType | undefined {
    const zone = assertTimeZoneName({ timeZone, argumentName: "timeZone" });
    const end = resolveDateInput({
        value: date,
        argumentName: "date",
    }).getTime();
    const transitions = transitionsBetween({
        start: end - searchWindow,
        end,
        timeZone: zone,
    });

    return transitions[transitions.length - 1];
}
