import type { TimeOfDayType } from "../types/time.type.js";
import { compareTimesOfDay } from "../compare-times-of-day/compare-times-of-day.js";
import { parseTimeOfDay } from "../parse-time-of-day/parse-time-of-day.js";
import { typeError } from "../utils/error.util.js";
import type { IsTimeOfDayInRangeArgumentsType } from "./is-time-of-day-in-range.type.js";

/**
 * Reports whether a time falls in a daily range.
 *
 * A range whose end is not after its start continues past midnight.
 * `22:00`–`06:00` contains `23:00` and `05:00`. The end is excluded
 * unless `includeEnd` is true.
 *
 * @throws {@link TypeError} When a bound cannot be read.
 * @example
 * isTimeOfDayInRange({
 *   time: { hour: 23, minute: 0, second: 0, millisecond: 0 },
 *   range: { start: "22:00", end: "06:00" },
 * }); // true
 */
export function isTimeOfDayInRange({
    time,
    range,
    includeEnd = false,
}: IsTimeOfDayInRangeArgumentsType): boolean {
    const start = readBound({
        bound: range.start,
        argumentName: "range.start",
    });
    const end = readBound({ bound: range.end, argumentName: "range.end" });
    const afterStart = compareTimesOfDay({ first: time, second: start })! >= 0;
    const beforeEnd = includeEnd
        ? compareTimesOfDay({ first: time, second: end })! <= 0
        : compareTimesOfDay({ first: time, second: end })! < 0;
    if (compareTimesOfDay({ first: end, second: start })! > 0) {
        return afterStart && beforeEnd;
    }

    return afterStart || beforeEnd;
}

/**
 * @param argumentName - The parameter name used in an error.
 * @throws {@link TypeError} When the bound cannot be read.
 */
function readBound({
    bound,
    argumentName,
}: {
    bound: TimeOfDayType | string;
    argumentName: string;
}): TimeOfDayType {
    if (typeof bound === "string") {
        const parsed = parseTimeOfDay(bound);
        if (parsed === undefined) {
            throw typeError({
                functionName: "isTimeOfDayInRange",
                argumentName,
                requirement: "a time of day",
                value: bound,
            });
        }

        return parsed;
    }

    return bound;
}
