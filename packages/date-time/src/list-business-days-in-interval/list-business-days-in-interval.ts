import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import {
    startOfInstant,
    addDurationToInstant,
} from "../utils/arithmetic.util.js";
import {
    isBusinessInstant,
    resolveBusinessCalendar,
} from "../utils/business.util.js";
import { rangeError } from "../utils/error.util.js";
import { readInterval } from "../utils/interval.util.js";

const maximumResultCount = 100_000;

export type ListBusinessDaysInIntervalArgumentsType = BusinessCalendarType & {
    /** The inclusive start of the half-open interval. */
    start: DateInputType;
    /** The exclusive end of the half-open interval. */
    end: DateInputType;
};

/**
 * Lists the start of each business day that overlaps an interval.
 *
 * @returns A new array, oldest first.
 * @throws {@link RangeError} When the result would exceed 100000 days.
 * @example
 * listBusinessDaysInInterval({
 *   start: new Date("2026-11-27T00:00:00Z"),
 *   end: new Date("2026-11-30T00:00:00Z"),
 *   timeZone: "UTC",
 * }).length; // 1
 */
export function listBusinessDaysInInterval({
    start,
    end,
    workingDays,
    businessHours,
    holidays,
    timeZone,
}: ListBusinessDaysInIntervalArgumentsType): Date[] {
    const resolved = resolveBusinessCalendar({
        ...(workingDays !== undefined ? { workingDays } : {}),
        ...(businessHours !== undefined ? { businessHours } : {}),
        ...(holidays !== undefined ? { holidays } : {}),
        ...(timeZone !== undefined ? { timeZone } : {}),
    });
    const checked = readInterval({ value: { start, end } });
    let cursor = startOfInstant({
        epochMilliseconds: checked.start.getTime(),
        unit: "day",
        timeZone: resolved.timeZone,
        weekStartsOn: 1,
    });
    const dates: Date[] = [];
    while (cursor < checked.end.getTime()) {
        const next = addDurationToInstant({
            epochMilliseconds: cursor,
            duration: { days: 1 },
            timeZone: resolved.timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
        if (
            next > checked.start.getTime() &&
            isBusinessInstant({ epochMilliseconds: cursor, calendar: resolved })
        ) {
            dates.push(new Date(cursor));
            if (dates.length > maximumResultCount) {
                throw rangeError({
                    argumentName: "interval",
                    requirement: "at most 100000 business days",
                    value: {
                        start,
                        end,
                    },
                });
            }
        }
        cursor = next;
    }

    return dates;
}
