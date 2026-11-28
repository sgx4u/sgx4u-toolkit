import { intervalsOverlap, isIntervalValue } from "../utils/interval.util.js";
import type { DoIntervalsOverlapArgumentsType } from "./do-intervals-overlap.type.js";

/**
 * Reports whether two half-open intervals overlap.
 *
 * By default, intervals that only touch at an endpoint do not overlap.
 *
 * @returns `true` when the intervals overlap, or `undefined` when either interval is not usable.
 * @example
 * doIntervalsOverlap({
 *   first: { start: new Date(0), end: new Date(10) },
 *   second: { start: new Date(10), end: new Date(20) },
 * }); // false
 */
export function doIntervalsOverlap({
    first,
    second,
    countTouchingAsOverlap = false,
}: DoIntervalsOverlapArgumentsType): boolean | undefined {
    if (!isIntervalValue(first) || !isIntervalValue(second)) return undefined;

    return intervalsOverlap({ first, second, countTouchingAsOverlap });
}
