import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { isDateValue } from "../utils/date-value.util.js";
import { typeError } from "../utils/error.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";

export type IsHolidayArgumentsType = {
    date: DateInputType;
    /**
     * Holidays to match. A bare date has no name. Omit it for none.
     *
     * @defaultValue `[]`
     */
    holidays?: readonly (ConfiguredHolidayType | DateInputType)[];
    /**
     * Zone used to read the calendar day.
     *
     * @defaultValue The system time zone.
     */
    timeZone?: string;
    /**
     * When `true`, the result is `{ isHoliday, name? }` instead of a boolean.
     *
     * @defaultValue `false`
     */
    includeName?: boolean;
};

/** A holiday check that also carries the matched name. */
export type HolidayCheckType = {
    /** Whether the calendar day is in `holidays`. */
    isHoliday: boolean;
    /** The first matched holiday's name, when it has one. */
    name?: string;
};

/**
 * Reports whether a date is one of the given holidays.
 *
 * Matching uses the calendar day in `timeZone`. A date-only holiday string
 * is that day in the same zone. The first match wins.
 *
 * @returns `false` when the day is not a holiday or `date` is not a real date. With `includeName: true`, `{ isHoliday, name? }`.
 * @throws {@link TypeError} When `holidays` is not an array.
 * @throws {@link RangeError} When `timeZone` is not a usable zone.
 * @example
 * isHoliday({ date: "2026-01-26", holidays: [{ date: "2026-01-26", name: "Republic Day" }], timeZone: "Asia/Kolkata" }); // true
 */
export function isHoliday(
    isHolidayArguments: IsHolidayArgumentsType & { includeName: true },
): HolidayCheckType;
export function isHoliday(
    isHolidayArguments: IsHolidayArgumentsType & { includeName?: false },
): boolean;
export function isHoliday(
    isHolidayArguments: IsHolidayArgumentsType,
): boolean | HolidayCheckType {
    const zone = resolveTimeZone({ timeZone: isHolidayArguments.timeZone });
    if (
        isHolidayArguments.holidays !== undefined &&
        !Array.isArray(isHolidayArguments.holidays)
    ) {
        throw typeError({
            argumentName: "holidays",
            requirement: "an array of { date, name? }",
            value: isHolidayArguments.holidays,
        });
    }

    const resolved = readDateInput({
        value: isHolidayArguments.date,
        timeZone: zone,
    });
    const match =
        resolved === undefined
            ? undefined
            : findHoliday({
                  holidays: isHolidayArguments.holidays ?? [],
                  date: resolved,
                  timeZone: zone,
              });
    if (isHolidayArguments.includeName === true) {
        if (match?.name === undefined) {
            return { isHoliday: match !== undefined };
        }

        return { isHoliday: true, name: match.name };
    }

    return match !== undefined;
}

function findHoliday({
    holidays,
    date,
    timeZone,
}: {
    holidays: readonly (ConfiguredHolidayType | DateInputType)[];
    date: Date;
    timeZone: string;
}): ConfiguredHolidayType | undefined {
    const parts = readDateParts({
        epochMilliseconds: date.getTime(),
        timeZone,
    });
    for (const holiday of holidays) {
        const entry = holidayEntry(holiday);
        const holidayDate = readDateInput({ value: entry.date, timeZone });
        if (holidayDate === undefined) {
            continue;
        }

        const holidayParts = readDateParts({
            epochMilliseconds: holidayDate.getTime(),
            timeZone,
        });
        if (
            holidayParts.year === parts.year &&
            holidayParts.month === parts.month &&
            holidayParts.day === parts.day
        ) {
            return entry;
        }
    }

    return undefined;
}

function holidayEntry(
    holiday: ConfiguredHolidayType | DateInputType,
): ConfiguredHolidayType {
    if (
        isDateValue(holiday) ||
        typeof holiday === "string" ||
        typeof holiday === "number"
    ) {
        return { date: holiday };
    }

    return holiday;
}
