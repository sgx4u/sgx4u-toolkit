import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";

export type GetQuarterArgumentsType = {
    date: DateInputType;
    /** Zone used to read the calendar month. */
    timeZone?: string;
};

/**
 * Returns the calendar quarter, from 1 through 4.
 *
 * January through March are quarter 1.
 *
 * @returns `1`, `2`, `3`, or `4`, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * getQuarter({ date: "2026-11-26T00:00:00Z", timeZone: "UTC" }); // 4
 */
export function getQuarter({
    date,
    timeZone,
}: GetQuarterArgumentsType): 1 | 2 | 3 | 4 | undefined {
    const zone = resolveTimeZone({ timeZone });
    const instant = readDateInput({ value: date, timeZone: zone });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
    return (Math.floor((parts.month - 1) / 3) + 1) as 1 | 2 | 3 | 4;
}
