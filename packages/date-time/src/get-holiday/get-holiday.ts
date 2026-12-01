import type { HolidayType } from "../types/holiday.type.js";
import { resolveDateInput } from "../utils/date-input.util.js";
import { typeError } from "../utils/error.util.js";
import { holidaysInYear } from "../utils/holiday.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { CalendarDateType } from "../types/time.type.js";
import type { GetHolidayArgumentsType } from "./get-holiday.type.js";

/**
 * Returns the holiday that falls on a date, if any.
 *
 * Matching uses the calendar day in `timeZone`. By default the observed
 * substitute day matches. The original date matches as well.
 *
 * @returns The holiday, or `undefined` when the day is not a holiday.
 * @throws {@link TypeError} When `rules` is not an array.
 * @throws {@link RangeError} When `date` is not a real date, or `timeZone` is not usable.
 * @example
 * getHoliday({ date: "2020-07-03T00:00:00Z", rules: [{ name: "Independence Day", date: { kind: "fixed", month: 7, day: 4 }, observed: "nearest-weekday" }], timeZone: "UTC" })?.name; // "Independence Day"
 */
export function getHoliday({
    date,
    rules,
    timeZone,
    matchObservedDate = true,
}: GetHolidayArgumentsType): HolidayType | undefined {
    if (!Array.isArray(rules)) {
        throw typeError({
            functionName: "getHoliday",
            argumentName: "rules",
            requirement: "an array of holiday rules",
            value: rules,
        });
    }

    const zone = resolveTimeZone({ functionName: "getHoliday", timeZone });
    const parts = readDateParts({
        epochMilliseconds: resolveDateInput({
            functionName: "getHoliday",
            value: date,
            argumentName: "date",
            timeZone: zone,
        }).getTime(),
        timeZone: zone,
    });
    const calendarDate = {
        year: parts.year,
        month: parts.month,
        day: parts.day,
    };
    return holidaysInYear({ year: parts.year, rules }).find(
        (holiday) =>
            sameDate({ first: holiday.date, second: calendarDate }) ||
            (matchObservedDate &&
                sameDate({
                    first: holiday.observedDate,
                    second: calendarDate,
                })),
    );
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
