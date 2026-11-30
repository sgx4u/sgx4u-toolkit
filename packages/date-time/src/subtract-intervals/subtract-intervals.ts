import type { IntervalType } from "../types/interval.type.js";
import { typeError } from "../utils/error.util.js";
import { readInterval, subtractIntervalList } from "../utils/interval.util.js";
import type { SubtractIntervalsArgumentsType } from "./subtract-intervals.type.js";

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
            functionName: "subtractIntervals",
            argumentName: "removed",
            requirement: "an array of intervals",
            value: removed,
        });
    }

    return subtractIntervalList({
        functionName: "subtractIntervals",
        source: readInterval({
            functionName: "subtractIntervals",
            value: { start, end },
            argumentName: "interval",
        }),
        removed: removed.map((interval, index) =>
            readInterval({
                functionName: "subtractIntervals",
                value: interval,
                argumentName: `removed[${String(index)}]`,
            }),
        ),
    });
}
