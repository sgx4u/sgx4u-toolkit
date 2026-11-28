import type { DateInputType } from "../types/date-input.type.js";
import type { WeeklyScheduleType } from "../types/schedule.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { scheduleIsOpen } from "../utils/opening-hours.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";

export type IsOpenAtArgumentsType = {
    date: DateInputType;
    /** Weekly hours and optional closures. */
    schedule: WeeklyScheduleType;
    timeZone?: string;
};

/**
 * Reports whether a weekly schedule is open at a date.
 *
 * A range whose end is not after its start continues past midnight. A
 * closure removes that calendar day and the overnight range that starts
 * on it.
 *
 * @throws {@link RangeError} When `timeZone` is not usable.
 * @example
 * isOpenAt({
 *   date: "2026-11-26T12:00:00Z",
 *   schedule: { hours: { 4: [{ start: "09:00", end: "17:00" }] } },
 *   timeZone: "UTC",
 * }); // true
 */
export function isOpenAt({
    date,
    schedule,
    timeZone,
}: IsOpenAtArgumentsType): boolean {
    const zone = resolveTimeZone({ timeZone });
    const instant = readDateInput({ value: date, timeZone: zone });
    if (instant === undefined) return false;

    return scheduleIsOpen({
        epochMilliseconds: instant.getTime(),
        schedule,
        timeZone: zone,
    });
}
