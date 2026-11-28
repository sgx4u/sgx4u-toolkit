import type { DateInputType } from "../types/date-input.type.js";
import type { TimeUnitType, WeekdayType } from "../types/time.type.js";
import { startOfInstant } from "../utils/arithmetic.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import { assertTimeUnit } from "../utils/unit.util.js";

export type IsSameUnitArgumentsType = {
    first: DateInputType;
    second: DateInputType;
    unit: TimeUnitType;
    timeZone?: string;
    /** ISO weekday that starts the week. */
    weekStartsOn?: WeekdayType;
};

/**
 * Reports whether two dates fall in the same unit in a time zone.
 *
 * A week uses `weekStartsOn`, which defaults to Monday. The comparison is
 * the start of that unit, so a daylight-saving day still counts as one day.
 *
 * @throws {@link RangeError} When the unit, zone, or `weekStartsOn` is invalid.
 * @example
 * isSameUnit({
 *   first: "2024-06-15T23:00:00Z",
 *   second: "2024-06-16T02:00:00Z",
 *   unit: "day",
 *   timeZone: "Asia/Kolkata",
 * }); // true
 */
export function isSameUnit({
    first,
    second,
    unit,
    timeZone,
    weekStartsOn,
}: IsSameUnitArgumentsType): boolean {
    const zone = resolveTimeZone({ timeZone });
    const checkedWeekStartsOn = resolveWeekStartsOn(weekStartsOn);
    const checkedUnit = assertTimeUnit({ value: unit });
    const firstInstant = readDateInput({ value: first, timeZone: zone });
    const secondInstant = readDateInput({ value: second, timeZone: zone });
    if (firstInstant === undefined || secondInstant === undefined) return false;

    const firstStart = startOfInstant({
        epochMilliseconds: firstInstant.getTime(),
        unit: checkedUnit,
        timeZone: zone,
        weekStartsOn: checkedWeekStartsOn,
    });
    const secondStart = startOfInstant({
        epochMilliseconds: secondInstant.getTime(),
        unit: checkedUnit,
        timeZone: zone,
        weekStartsOn: checkedWeekStartsOn,
    });
    return firstStart === secondStart;
}
