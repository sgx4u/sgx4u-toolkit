import { assertWorkingDays } from "../utils/business-config.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { IsWeekendArgumentsType } from "./is-weekend.type.js";

const defaultWorkingDays = [1, 2, 3, 4, 5] as const;

/**
 * Reports whether a date falls on a weekend day.
 *
 * A weekend day is any ISO weekday not listed in `workingDays`. The default
 * working week is Monday through Friday. A value that is not a real date
 * returns `false`.
 *
 * @throws {@link TypeError} When `workingDays` is not an array.
 * @throws {@link RangeError} When a working day is outside 1 through 7 or `timeZone` is not usable.
 * @example
 * isWeekend({ date: "2026-11-28T00:00:00Z", timeZone: "UTC" }); // true
 */
export function isWeekend({
    date,
    workingDays,
    timeZone,
}: IsWeekendArgumentsType): boolean {
    const zone = resolveTimeZone({ functionName: "isWeekend", timeZone });
    const open =
        workingDays === undefined
            ? defaultWorkingDays
            : assertWorkingDays({ workingDays, functionName: "isWeekend" });
    const instant = readDateInput({
        functionName: "isWeekend",
        value: date,
        timeZone: zone,
    });
    if (instant === undefined) return false;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
    return !open.includes(parts.weekday);
}
