import type { DateInputType } from "../types/date-input.type.js";
import type { IntervalType } from "../types/interval.type.js";
import { typeError } from "../utils/error.util.js";
import { readInterval, subtractIntervalList } from "../utils/interval.util.js";

export type SubtractIntervalsArgumentsType = {
    /** The inclusive start of the interval to cut. */
    start: DateInputType;
    /** The exclusive end of the interval to cut. */
    end: DateInputType;
    /** Intervals to take away from `start` through `end`. */
    removed: readonly IntervalType[];
};

/**
 * Returns the parts of the source interval that `removed` does not cover.
 *
 * @returns The remaining pieces, sorted. Empty pieces are omitted.
 * @throws {@link TypeError} When `removed` is not an array.
 * @throws {@link RangeError} When an interval is invalid.
 * @example
 * subtractIntervals({
 *   start: new Date(0),
 *   end: new Date(10),
 *   removed: [{ start: new Date(2), end: new Date(4) }],
 * }).length; // 2
 */
export function subtractIntervals({
    start,
    end,
    removed,
}: SubtractIntervalsArgumentsType): IntervalType[] {
    if (!Array.isArray(removed)) {
        throw typeError({
            argumentName: "removed",
            requirement: "an array of intervals",
            value: removed,
        });
    }

    return subtractIntervalList({
        source: readInterval({
            value: { start, end },
            argumentName: "interval",
        }),
        removed: removed.map((interval, index) =>
            readInterval({
                value: interval,
                argumentName: `removed[${String(index)}]`,
            }),
        ),
    });
}
