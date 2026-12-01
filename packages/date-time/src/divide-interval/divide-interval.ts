import type { IntervalType } from "../types/interval.type.js";
import { rangeError } from "../utils/error.util.js";
import { isIntervalValue } from "../utils/interval.util.js";
import type { DivideIntervalArgumentsType } from "./divide-interval.type.js";

/**
 * Splits an interval into equal parts.
 *
 * Part lengths differ by at most one millisecond. The parts are in order
 * and cover the whole interval.
 *
 * @returns The parts, or `undefined` when the interval is not usable or `partCount` is not an integer.
 * @throws {@link RangeError} When `partCount` is an integer less than 1.
 * @example
 * divideInterval({
 *   interval: { start: new Date(0), end: new Date(10) },
 *   partCount: 2,
 * })?.map((part) => part.end.getTime()); // [5, 10]
 */
export function divideInterval({
    interval,
    partCount,
}: DivideIntervalArgumentsType): IntervalType[] | undefined {
    if (!isIntervalValue(interval)) return undefined;
    if (typeof partCount !== "number" || !Number.isInteger(partCount)) {
        return undefined;
    }

    if (partCount < 1) {
        throw rangeError({
            functionName: "divideInterval",
            argumentName: "partCount",
            requirement: "a positive integer",
            value: partCount,
        });
    }

    const start = interval.start.getTime();
    const length = interval.end.getTime() - start;
    const base = Math.floor(length / partCount);
    const remainder = length - base * partCount;
    const parts: IntervalType[] = [];
    let cursor = start;
    for (let index = 0; index < partCount; index += 1) {
        const size = base + (index < remainder ? 1 : 0);
        const next = cursor + size;
        parts.push({ start: new Date(cursor), end: new Date(next) });
        cursor = next;
    }

    return parts;
}
