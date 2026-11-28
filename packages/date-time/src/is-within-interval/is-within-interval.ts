import type { DateInputType } from "../types/date-input.type.js";
import type { IntervalType } from "../types/interval.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { isIntervalValue } from "../utils/interval.util.js";

export type IsWithinIntervalArgumentsType = {
    date: DateInputType;
    /** The half-open interval. */
    interval: IntervalType;
};

/**
 * Reports whether a date is inside a half-open interval.
 *
 * The start is included and the end is excluded.
 *
 * @example
 * isWithinInterval({
 *   date: "2026-01-01T12:00:00Z",
 *   interval: {
 *     start: new Date("2026-01-01T00:00:00Z"),
 *     end: new Date("2026-01-02T00:00:00Z"),
 *   },
 * }); // true
 */
export function isWithinInterval({
    date,
    interval,
}: IsWithinIntervalArgumentsType): boolean {
    if (!isIntervalValue(interval)) return false;

    const instant = readDateInput({ value: date });
    if (instant === undefined) return false;

    const instantTime = instant.getTime();
    return (
        instantTime >= interval.start.getTime() &&
        instantTime < interval.end.getTime()
    );
}
