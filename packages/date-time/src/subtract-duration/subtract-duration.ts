import type { DateInputType } from "../types/date-input.type.js";
import type { DurationType } from "../types/duration.type.js";
import type {
    DisambiguationOptionsType,
    OverflowType,
    TimeZoneOptionsType,
} from "../types/options.type.js";
import { addDuration } from "../add-duration/add-duration.js";
import { readDuration, negatedDuration } from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";

/** Options for {@link subtractDuration}. */
export type SubtractDurationOptionsType = TimeZoneOptionsType &
    DisambiguationOptionsType & {
        /**
         * What to do when the day does not exist in the target month.
         *
         * @defaultValue `"constrain"`
         */
        overflow?: OverflowType;
    };

export type SubtractDurationArgumentsType = SubtractDurationOptionsType & {
    date: DateInputType;
    duration: DurationType;
};

/**
 * Subtracts a duration from a date.
 *
 * This is `addDuration` with every field negated. The same overflow and
 * daylight-saving rules apply.
 *
 * @returns A new `Date`, or `undefined` when `date` or `duration` is not usable.
 * @throws {@link RangeError} When `timeZone` is not a usable zone, `disambiguation` or `overflow` is not a known mode, the day does not exist and `overflow` is `"reject"`, or `"reject"` hits a gap or overlap.
 * @example
 * subtractDuration({ date: "2026-03-31T00:00:00Z", duration: { months: 1 }, timeZone: "UTC" })?.toISOString(); // "2026-02-28T00:00:00.000Z"
 */
export function subtractDuration({
    date,
    duration,
    timeZone,
    disambiguation,
    overflow = "constrain",
}: SubtractDurationArgumentsType): Date | undefined {
    const checked = readDuration(duration);
    if (checked === undefined) return undefined;
    if (overflow !== "constrain" && overflow !== "reject") {
        throw rangeError({
            argumentName: "overflow",
            requirement: `"constrain" or "reject"`,
            value: overflow,
        });
    }

    return addDuration({
        date,
        duration: negatedDuration(checked),
        ...(timeZone !== undefined ? { timeZone } : {}),
        ...(disambiguation !== undefined ? { disambiguation } : {}),
        overflow,
    });
}
