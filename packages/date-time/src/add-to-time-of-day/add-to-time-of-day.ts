import type { TimeOfDayType } from "../types/time.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { clockMilliseconds, readDuration } from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import type { AddToTimeOfDayArgumentsType } from "./add-to-time-of-day.type.js";

/**
 * Adds a duration to a time of day, wrapping past midnight.
 *
 * Months and years are rejected because a time of day has no calendar date.
 * Weeks and days become part of `dayOffset`.
 *
 * @returns The wrapped time and how many calendar days were crossed, or `undefined` when `time` or `duration` is not usable. Negative durations cross backward.
 * @throws {@link RangeError} When the duration contains months or years.
 * @example
 * addToTimeOfDay({
 *   time: { hour: 23, minute: 30, second: 0, millisecond: 0 },
 *   duration: { hours: 2 },
 * }); // { time: { hour: 1, minute: 30, second: 0, millisecond: 0 }, dayOffset: 1 }
 */
export function addToTimeOfDay({
    time,
    duration,
}: AddToTimeOfDayArgumentsType):
    { time: TimeOfDayType; dayOffset: number } | undefined {
    if (!isTimeOfDayValue(time)) return undefined;

    const checked = readDuration(duration);
    if (checked === undefined) return undefined;

    if ((checked.years ?? 0) !== 0 || (checked.months ?? 0) !== 0) {
        throw rangeError({
            functionName: "addToTimeOfDay",
            argumentName: "duration",
            requirement: "free of months and years",
            value: duration,
        });
    }

    const total =
        time.hour * 3_600_000 +
        time.minute * 60_000 +
        time.second * 1_000 +
        time.millisecond +
        clockMilliseconds(checked) +
        (checked.days ?? 0) * MILLISECONDS_PER_DAY +
        (checked.weeks ?? 0) * 7 * MILLISECONDS_PER_DAY;

    const dayOffset = Math.floor(total / MILLISECONDS_PER_DAY);
    const remainder = total - dayOffset * MILLISECONDS_PER_DAY;

    return { time: timeFromMilliseconds(remainder), dayOffset };
}

function isTimeOfDayValue(time: unknown): time is TimeOfDayType {
    if (time === null || typeof time !== "object") return false;

    const record = time as TimeOfDayType;
    return (
        Number.isFinite(record.hour) &&
        Number.isFinite(record.minute) &&
        Number.isFinite(record.second) &&
        Number.isFinite(record.millisecond)
    );
}

/** @param milliseconds - A length in `[0, 86400000)`. */
function timeFromMilliseconds(milliseconds: number): TimeOfDayType {
    const hour = Math.floor(milliseconds / 3_600_000);
    const minute = Math.floor((milliseconds % 3_600_000) / 60_000);
    const second = Math.floor((milliseconds % 60_000) / 1_000);
    const millisecond = milliseconds % 1_000;

    return { hour, minute, second, millisecond };
}
