import type { DateInputType } from "../types/date-input.type.js";
import type { DurationType } from "../types/duration.type.js";
import { addDuration } from "../add-duration/add-duration.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import {
    isNegativeDuration,
    negatedDuration,
    readDuration,
} from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";

export type IsWithinLastArgumentsType = {
    date: DateInputType;
    /** It must not be negative. */
    duration: DurationType;
    /** The instant to use instead of the current time. */
    now?: DateInputType;
    /** Zone used when calendar units move the window. */
    timeZone?: string;
};

/**
 * Reports whether a date is between now minus a duration and now.
 *
 * Both ends are included. Calendar units in the duration are applied in
 * the zone.
 *
 * @throws {@link RangeError} When `duration` is negative.
 * @example
 * isWithinLast({
 *   date: "2025-12-31T12:00:00Z",
 *   duration: { days: 1 },
 *   now: "2026-01-01T00:00:00Z",
 *   timeZone: "UTC",
 * }); // true
 */
export function isWithinLast({
    date,
    duration,
    now,
    timeZone,
}: IsWithinLastArgumentsType): boolean {
    const checked = readDuration(duration);
    if (checked === undefined) return false;
    if (isNegativeDuration(checked)) {
        throw rangeError({
            argumentName: "duration",
            requirement: "a zero or positive duration",
            value: duration,
        });
    }

    const zone = resolveTimeZone({ timeZone });
    const instant = readDateInput({ value: date, timeZone: zone });
    if (instant === undefined) return false;

    const current =
        now === undefined
            ? resolveNow({ now: undefined, timeZone: zone })
            : readDateInput({ value: now, timeZone: zone });
    if (current === undefined) return false;

    const earlier = addDuration({
        date: current,
        duration: negatedDuration(checked),
        timeZone: zone,
    });
    if (earlier === undefined) return false;

    const instantTime = instant.getTime();
    const nowTime = current.getTime();
    return instantTime >= earlier.getTime() && instantTime <= nowTime;
}
