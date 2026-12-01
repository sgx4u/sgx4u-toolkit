import type { IntervalType } from "../types/interval.type.js";
import { intersectionOf, readInterval } from "../utils/interval.util.js";
import type { GetIntervalIntersectionArgumentsType } from "./get-interval-intersection.type.js";

/**
 * Returns the shared part of two intervals.
 *
 * @returns The overlap, or `undefined` when there is none.
 * @throws {@link TypeError} When an interval has the wrong shape.
 * @throws {@link RangeError} When an interval is invalid.
 * @example
 * getIntervalIntersection({
 *   first: { start: new Date(0), end: new Date(10) },
 *   second: { start: new Date(5), end: new Date(15) },
 * })?.start.getTime(); // 5
 */
export function getIntervalIntersection({
    first,
    second,
}: GetIntervalIntersectionArgumentsType): IntervalType | undefined {
    return intersectionOf({
        first: readInterval({
            functionName: "getIntervalIntersection",
            value: first,
            argumentName: "first",
        }),
        second: readInterval({
            functionName: "getIntervalIntersection",
            value: second,
            argumentName: "second",
        }),
    });
}
