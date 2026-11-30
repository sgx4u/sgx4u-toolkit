import type { DurationType } from "@sgx4u/date-time";
import {
    millisecondsPerHour,
    millisecondsPerMinute,
    millisecondsPerSecond,
} from "../constants/retry-defaults.constants.js";

/**
 * Converts clock fields to whole milliseconds.
 *
 * Years, months, weeks, and days are calendar units. A non-zero calendar
 * field returns `undefined` instead of a silent under-count. Fractional
 * seconds are rounded to the nearest millisecond. A negative duration
 * returns 0.
 */
export function clockDurationToMilliseconds(
    duration: DurationType,
): number | undefined {
    if (
        (duration.years ?? 0) !== 0 ||
        (duration.months ?? 0) !== 0 ||
        (duration.weeks ?? 0) !== 0 ||
        (duration.days ?? 0) !== 0
    ) {
        return undefined;
    }

    const total =
        (duration.hours ?? 0) * millisecondsPerHour +
        (duration.minutes ?? 0) * millisecondsPerMinute +
        (duration.seconds ?? 0) * millisecondsPerSecond +
        (duration.milliseconds ?? 0);
    if (!Number.isFinite(total)) return undefined;

    return Math.max(0, Math.round(total));
}
