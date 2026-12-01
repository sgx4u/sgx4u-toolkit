import type { HolidayType } from "../types/holiday.type.js";
import type { CalendarDateType } from "../types/time.type.js";
import { holidaysInYear } from "../utils/holiday.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import { typeError } from "../utils/error.util.js";
import type { CreateHolidayPredicateArgumentsType } from "./create-holiday-predicate.type.js";

/**
 * Builds a holiday predicate that caches each year the first time it is asked.
 *
 * The predicate is suitable for `BusinessCalendarType.holidays`. It reads the
 * calendar day in `timeZone`.
 *
 * @throws {@link TypeError} When `rules` is not an array.
 * @throws {@link RangeError} When `timeZone` is unusable.
 * @example
 * const isIndianHoliday = createHolidayPredicate({
 *   rules: [{ name: "Republic Day", date: { kind: "fixed", month: 1, day: 26 } }],
 *   timeZone: "Asia/Kolkata",
 * });
 * isIndianHoliday(new Date("2026-01-25T18:30:00Z")); // true
 */
export function createHolidayPredicate({
    rules,
    timeZone,
    matchObservedDate,
}: CreateHolidayPredicateArgumentsType): (date: Date) => boolean {
    if (!Array.isArray(rules)) {
        throw typeError({
            functionName: "createHolidayPredicate",
            argumentName: "rules",
            requirement: "an array of holiday rules",
            value: rules,
        });
    }

    const zone = resolveTimeZone({
        functionName: "createHolidayPredicate",
        timeZone,
    });
    const matchObserved = matchObservedDate ?? true;
    const cache = new Map<number, HolidayType[]>();

    return (date) => {
        const parts = readDateParts({
            epochMilliseconds: date.getTime(),
            timeZone: zone,
        });
        let yearHolidays = cache.get(parts.year);

        if (yearHolidays === undefined) {
            yearHolidays = holidaysInYear({ year: parts.year, rules });
            cache.set(parts.year, yearHolidays);
        }

        const calendarDate = {
            year: parts.year,
            month: parts.month,
            day: parts.day,
        };
        return yearHolidays.some(
            (holiday) =>
                sameDate({ first: holiday.date, second: calendarDate }) ||
                (matchObserved &&
                    sameDate({
                        first: holiday.observedDate,
                        second: calendarDate,
                    })),
        );
    };
}

function sameDate({
    first,
    second,
}: {
    first: CalendarDateType;
    second: CalendarDateType;
}): boolean {
    return (
        first.year === second.year &&
        first.month === second.month &&
        first.day === second.day
    );
}
