import { readDateInput } from "../utils/date-input.util.js";
import type { ClampDateArgumentsType } from "./clamp-date.type.js";

/**
 * Limits a date to an inclusive range.
 *
 * @returns A new `Date` inside the range, or `undefined` when any value is not a real date. The inputs are not mutated.
 * @throws {@link RangeError} When `start` is after `end`.
 * @example
 * clampDate({
 *   date: "2024-01-10T00:00:00Z",
 *   start: "2024-01-01T00:00:00Z",
 *   end: "2024-01-05T00:00:00Z",
 * })?.toISOString(); // "2024-01-05T00:00:00.000Z"
 */
export function clampDate({
    date,
    start,
    end,
}: ClampDateArgumentsType): Date | undefined {
    const instant = readDateInput({ functionName: "clampDate", value: date });
    const startDate = readDateInput({
        functionName: "clampDate",
        value: start,
    });
    const endDate = readDateInput({ functionName: "clampDate", value: end });
    if (
        instant === undefined ||
        startDate === undefined ||
        endDate === undefined
    ) {
        return undefined;
    }

    if (startDate.getTime() > endDate.getTime()) {
        throw new RangeError(
            'clampDate: expected "start" to be at or before "end", but received a start after the end.',
        );
    }

    if (instant.getTime() < startDate.getTime()) return startDate;
    if (instant.getTime() > endDate.getTime()) return endDate;

    return instant;
}
