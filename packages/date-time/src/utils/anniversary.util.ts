import type { LeapDayBirthdayType } from "../get-age/get-age.type.js";
import type { CalendarDateType } from "../types/time.type.js";
import { isGregorianLeapYear } from "./gregorian.util.js";

/**
 * The anniversary calendar date in `year`.
 *
 * A February 29 birthday falls on March 1 in a common year unless the
 * policy says February 28.
 */
export function anniversaryDate({
    birth,
    year,
    leapDayBirthday,
}: {
    birth: CalendarDateType;
    year: number;
    leapDayBirthday: LeapDayBirthdayType;
}): CalendarDateType {
    if (birth.month === 2 && birth.day === 29 && !isGregorianLeapYear(year)) {
        if (leapDayBirthday === "february-28") {
            return { year, month: 2, day: 28 };
        }

        return { year, month: 3, day: 1 };
    }

    return { year, month: birth.month, day: birth.day };
}

/** @returns Negative when `left` is before `right`. */
export function compareCalendarDates({
    left,
    right,
}: {
    left: CalendarDateType;
    right: CalendarDateType;
}): number {
    if (left.year !== right.year) return left.year - right.year;
    if (left.month !== right.month) return left.month - right.month;

    return left.day - right.day;
}
