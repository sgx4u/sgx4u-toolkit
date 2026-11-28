import type { DateInputType } from "../types/date-input.type.js";
import type { WeeklyScheduleType } from "../types/schedule.type.js";
import { resolveDateInput } from "../utils/date-input.util.js";
import { nextClosing } from "../utils/opening-hours.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";

export type GetNextClosingTimeArgumentsType = {
    date: DateInputType;
    /** Weekly hours and optional closures. */
    schedule: WeeklyScheduleType;
    timeZone?: string;
};

/**
 * Returns the next time a weekly schedule closes.
 *
 * When the instant is open, the result is the end of the current open
 * interval. The search stops after 400 days.
 *
 * @returns A new `Date`, or `undefined` when the schedule does not close.
 * @throws {@link RangeError} When `date` is not a real date.
 * @example
 * getNextClosingTime({
 *   date: "2026-11-26T12:00:00Z",
 *   schedule: { hours: { 4: [{ start: "09:00", end: "17:00" }] } },
 *   timeZone: "UTC",
 * })?.toISOString(); // "2026-11-26T17:00:00.000Z"
 */
export function getNextClosingTime({
    date,
    schedule,
    timeZone,
}: GetNextClosingTimeArgumentsType): Date | undefined {
    const zone = resolveTimeZone({ timeZone });
    const closing = nextClosing({
        epochMilliseconds: resolveDateInput({
            value: date,
            argumentName: "date",
            timeZone: zone,
        }).getTime(),
        schedule,
        timeZone: zone,
    });

    return closing === undefined ? undefined : new Date(closing);
}
