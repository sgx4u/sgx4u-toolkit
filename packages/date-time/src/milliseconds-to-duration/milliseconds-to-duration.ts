import type { DurationType } from "../types/duration.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { rangeError } from "../utils/error.util.js";
import type { MillisecondsToDurationArgumentsType } from "./milliseconds-to-duration.type.js";

const unitSizes: Readonly<Record<(typeof order)[number], number>> = {
    week: 7 * MILLISECONDS_PER_DAY,
    day: MILLISECONDS_PER_DAY,
    hour: 3_600_000,
    minute: 60_000,
    second: 1_000,
    millisecond: 1,
};

const fieldNames: Readonly<Record<(typeof order)[number], keyof DurationType>> =
    {
        week: "weeks",
        day: "days",
        hour: "hours",
        minute: "minutes",
        second: "seconds",
        millisecond: "milliseconds",
    };

const order = [
    "week",
    "day",
    "hour",
    "minute",
    "second",
    "millisecond",
] as const;

/**
 * Splits a millisecond length into duration fields.
 *
 * @returns The duration. Zero fields are omitted, or `undefined` when `milliseconds` is not a finite number.
 * @throws {@link RangeError} When a unit is unknown or `smallestUnit` is larger than `largestUnit`.
 * @example
 * millisecondsToDuration({ milliseconds: 5_400_000 }); // { hours: 1, minutes: 30 }
 */
export function millisecondsToDuration({
    milliseconds,
    largestUnit: largest = "day",
    smallestUnit: smallest = "millisecond",
}: MillisecondsToDurationArgumentsType): DurationType | undefined {
    if (typeof milliseconds !== "number" || !Number.isFinite(milliseconds)) {
        return undefined;
    }

    const largestIndex = order.indexOf(largest);
    const smallestIndex = order.indexOf(smallest);
    if (largestIndex < 0) {
        throw rangeError({
            functionName: "millisecondsToDuration",
            argumentName: "largestUnit",
            requirement: "week, day, or a clock unit",
            value: largest,
        });
    }

    if (smallestIndex < 0) {
        throw rangeError({
            functionName: "millisecondsToDuration",
            argumentName: "smallestUnit",
            requirement: "a clock unit",
            value: smallest,
        });
    }

    if (smallestIndex < largestIndex) {
        throw rangeError({
            functionName: "millisecondsToDuration",
            argumentName: "smallestUnit",
            requirement: `a unit no larger than "${largest}"`,
            value: smallest,
        });
    }

    const sign = milliseconds < 0 ? -1 : 1;
    let remaining = Math.abs(milliseconds);
    const duration: DurationType = {};
    for (let index = largestIndex; index <= smallestIndex; index += 1) {
        const unit = order[index] as (typeof order)[number];
        const size = unitSizes[unit];
        const field = fieldNames[unit];

        if (index === smallestIndex) {
            const amount = (sign * remaining) / size;
            if (amount !== 0) {
                duration[field] = amount;
            }
            break;
        }

        const count = Math.floor(remaining / size);
        remaining -= count * size;
        if (count !== 0) {
            duration[field] = sign * count;
        }
    }

    return duration;
}
