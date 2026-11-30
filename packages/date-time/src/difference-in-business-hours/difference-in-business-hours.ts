import {
    businessHoursBetween,
    resolveBusinessCalendar,
} from "../utils/business.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import type { DifferenceInBusinessHoursArgumentsType } from "./difference-in-business-hours.type.js";

/**
 * Returns the working hours between two dates.
 *
 * Only time inside working hours counts. The result is fractional and
 * negative when `later` is before `earlier`.
 *
 * @returns Signed hours, or `undefined` when either date is not usable.
 * @throws {@link RangeError} When 3660 consecutive days have no business day, or business calendar fields are invalid.
 * @example
 * differenceInBusinessHours({
 *   later: "2026-11-27T10:00:00Z",
 *   earlier: "2026-11-26T16:00:00Z",
 *   timeZone: "UTC",
 * }); // 2
 */
export function differenceInBusinessHours({
    later,
    earlier,
    workingDays,
    businessHours,
    holidays,
    timeZone,
}: DifferenceInBusinessHoursArgumentsType): number | undefined {
    const resolved = resolveBusinessCalendar({
        functionName: "differenceInBusinessHours",
        workingDays,
        businessHours,
        holidays,
        timeZone,
    });
    const laterInstant = readDateInput({
        functionName: "differenceInBusinessHours",
        value: later,
        timeZone: resolved.timeZone,
    });
    const earlierInstant = readDateInput({
        functionName: "differenceInBusinessHours",
        value: earlier,
        timeZone: resolved.timeZone,
    });

    if (laterInstant === undefined || earlierInstant === undefined) {
        return undefined;
    }

    return businessHoursBetween({
        functionName: "differenceInBusinessHours",
        laterEpoch: laterInstant.getTime(),
        earlierEpoch: earlierInstant.getTime(),
        calendar: resolved,
    });
}
