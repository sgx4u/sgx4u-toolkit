import type { IntervalType } from "../types/interval.type.js";
import { resolveDateInput } from "./date-input.util.js";
import { rangeError, typeError } from "./error.util.js";

/**
 * Whether a value is a valid half-open interval.
 *
 * @returns `true` when both sides are real dates and end is not before start.
 */
export function isIntervalValue(value: unknown): value is IntervalType {
    if (value === null || typeof value !== "object") return false;

    const record = value as { start?: unknown; end?: unknown };
    try {
        const start = resolveDateInput({
            value: record.start,
            argumentName: "start",
            functionName: "isIntervalValue",
        });
        const end = resolveDateInput({
            value: record.end,
            argumentName: "end",
            functionName: "isIntervalValue",
        });

        return end.getTime() >= start.getTime();
    } catch {
        return false;
    }
}

/**
 * The shared part of two intervals.
 *
 * @returns The overlap, or `undefined` when they do not overlap.
 */
export function intersectionOf({
    first,
    second,
}: {
    first: IntervalType;
    second: IntervalType;
}): IntervalType | undefined {
    const start = Math.max(first.start.getTime(), second.start.getTime());
    const end = Math.min(first.end.getTime(), second.end.getTime());
    if (end <= start) return undefined;

    return { start: new Date(start), end: new Date(end) };
}

/** Whether two half-open intervals overlap. */
export function intervalsOverlap({
    first,
    second,
    countTouchingAsOverlap,
}: {
    first: IntervalType;
    second: IntervalType;
    countTouchingAsOverlap: boolean;
}): boolean {
    if (countTouchingAsOverlap) {
        return (
            first.start.getTime() <= second.end.getTime() &&
            second.start.getTime() <= first.end.getTime()
        );
    }

    return (
        first.start.getTime() < second.end.getTime() &&
        second.start.getTime() < first.end.getTime()
    );
}

/**
 * Parts of `source` that are not covered by `removed`.
 *
 * @returns The remaining pieces, sorted, without empty intervals.
 */
export function subtractIntervalList({
    source,
    removed,
    functionName,
}: {
    functionName: string;
    source: IntervalType;
    removed: readonly IntervalType[];
}): IntervalType[] {
    const cuts = mergeIntervalList({
        functionName,
        intervals: removed,
        mergeTouching: true,
    });
    const pieces: IntervalType[] = [];
    let cursor = source.start.getTime();
    const end = source.end.getTime();
    for (const cut of cuts) {
        const cutStart = Math.max(cut.start.getTime(), source.start.getTime());
        const cutEnd = Math.min(cut.end.getTime(), end);
        if (cutEnd <= cursor) {
            continue;
        }

        if (cutStart > cursor) {
            pieces.push({ start: new Date(cursor), end: new Date(cutStart) });
        }
        cursor = Math.max(cursor, cutEnd);
    }

    if (cursor < end) {
        pieces.push({ start: new Date(cursor), end: new Date(end) });
    }

    return pieces;
}

/**
 * Sorts intervals by start and joins overlaps.
 *
 * @param intervals - The intervals to combine. The array is not changed.
 * @param mergeTouching - Whether `[a, b)` and `[b, c)` become one interval.
 */
export function mergeIntervalList({
    functionName,
    intervals,
    mergeTouching,
}: {
    intervals: readonly IntervalType[];
    mergeTouching: boolean;
    functionName: string;
}): IntervalType[] {
    const sorted = intervals
        .map((interval, index) =>
            readInterval({
                functionName,
                value: interval,
                argumentName: `intervals[${String(index)}]`,
            }),
        )
        .sort((left, right) => left.start.getTime() - right.start.getTime());
    const merged: IntervalType[] = [];
    for (const interval of sorted) {
        const last = merged[merged.length - 1];
        if (last === undefined) {
            merged.push(interval);
            continue;
        }

        const overlaps = mergeTouching
            ? interval.start.getTime() <= last.end.getTime()
            : interval.start.getTime() < last.end.getTime();
        if (overlaps) {
            if (interval.end.getTime() > last.end.getTime()) {
                last.end = interval.end;
            }
            continue;
        }

        merged.push(interval);
    }

    return merged;
}

/**
 * Checks an interval and returns new dates for both ends.
 *
 * @param argumentName - The parameter name used in an error.
 * @returns A new interval with the same instants.
 * @throws {@link TypeError} When `value` is not an object with start and end.
 * @throws {@link RangeError} When an end is before its start or a side is not a real date.
 */
export function readInterval({
    functionName,
    value,
    argumentName = "interval",
}: {
    value: unknown;
    argumentName?: string | undefined;
    functionName: string;
}): IntervalType {
    if (value === null || typeof value !== "object") {
        throw typeError({
            functionName,

            argumentName,
            requirement: "an interval",
            value,
        });
    }

    const record = value as { start?: unknown; end?: unknown };
    const start = resolveDateInput({
        functionName,
        value: record.start,
        argumentName: `${argumentName}.start`,
    });
    const end = resolveDateInput({
        functionName,
        value: record.end,
        argumentName: `${argumentName}.end`,
    });
    if (end.getTime() < start.getTime()) {
        throw rangeError({
            functionName,

            argumentName,
            requirement: "an interval whose end is not before its start",
            value,
        });
    }

    return { start, end };
}
