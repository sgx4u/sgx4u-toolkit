import { readDateInput } from "../utils/date-input.util.js";
import { isIntervalValue } from "../utils/interval.util.js";
import type { IsWithinIntervalArgumentsType } from "./is-within-interval.type.js";

/**
 * Reports whether a date is inside a half-open interval.
 *
 * The start is included and the end is excluded. An interval that is not
 * usable, including one whose end is before its start, returns `false`.
 * A value that is not a real date returns `false`.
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

    const instant = readDateInput({
        functionName: "isWithinInterval",
        value: date,
    });
    if (instant === undefined) return false;

    const instantTime = instant.getTime();
    return (
        instantTime >= interval.start.getTime() &&
        instantTime < interval.end.getTime()
    );
}
