import { startOfInstant } from "../utils/arithmetic.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import { assertBoundaryUnit } from "../utils/unit.util.js";
import type { StartOfUnitArgumentsType } from "./start-of-unit.type.js";

/**
 * Returns the first millisecond of the unit that contains a date.
 *
 * A boundary that daylight saving skips, such as a missing midnight, moves
 * forward to the first instant that exists.
 *
 * @returns A new `Date`, or `undefined` when `date` is not a real date.
 * @throws {@link RangeError} When `unit`, `weekStartsOn`, or `timeZone` is invalid.
 * @example
 * startOfUnit({ date: "2026-11-26T15:45:00Z", unit: "day", timeZone: "UTC" })?.toISOString(); // "2026-11-26T00:00:00.000Z"
 */
export function startOfUnit({
    date,
    unit,
    timeZone,
    weekStartsOn,
}: StartOfUnitArgumentsType): Date | undefined {
    const zone = resolveTimeZone({ functionName: "startOfUnit", timeZone });
    const resolved = readDateInput({
        functionName: "startOfUnit",
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return undefined;

    return new Date(
        startOfInstant({
            functionName: "startOfUnit",
            epochMilliseconds: resolved.getTime(),
            unit: assertBoundaryUnit({
                functionName: "startOfUnit",
                value: unit,
            }),
            timeZone: zone,
            weekStartsOn: resolveWeekStartsOn({
                weekStartsOn: weekStartsOn,
                functionName: "startOfUnit",
            }),
        }),
    );
}
