import type { DurationType } from "../types/duration.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import {
    anniversaryDate,
    compareCalendarDates,
} from "../utils/anniversary.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    addGregorianMonths,
    UTCEpochMilliseconds,
} from "../utils/gregorian.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetAgeArgumentsType } from "../get-age/get-age.type.js";
import { readLeapDayPolicy } from "../get-age/get-age.js";

/**
 * Returns an age as years, months, and days.
 *
 * The fields are the calendar distance from the birth date to `now` in
 * the zone. A February 29 birthday follows the same common-year rule as
 * `getAge`.
 *
 * @returns Years, months, and days, or `undefined` when the inputs are not usable.
 * @throws {@link RangeError} When `leapDayBirthdayInCommonYears` is unknown, or `timeZone` is not usable.
 * @example
 * getAgeAsDuration({ birthDate: "2020-01-31", now: "2021-03-01T00:00:00Z", timeZone: "UTC" }); // { years: 1, months: 1, days: 1 }
 */
export function getAgeAsDuration({
    birthDate,
    now,
    timeZone,
    leapDayBirthdayInCommonYears,
}: GetAgeArgumentsType): DurationType | undefined {
    const zone = resolveTimeZone({
        functionName: "getAgeAsDuration",
        timeZone,
    });
    const birth = readDateInput({
        functionName: "getAgeAsDuration",
        value: birthDate,
        timeZone: zone,
    });
    const reference = readNow({ now, timeZone: zone });
    if (birth === undefined || reference === undefined) return undefined;
    if (birth.getTime() > reference.getTime()) return undefined;

    const policy = readLeapDayPolicy(leapDayBirthdayInCommonYears);
    const birthParts = readDateParts({
        epochMilliseconds: birth.getTime(),
        timeZone: zone,
    });
    const nowParts = readDateParts({
        epochMilliseconds: reference.getTime(),
        timeZone: zone,
    });
    let years = nowParts.year - birthParts.year;
    const anniversary = anniversaryDate({
        birth: birthParts,
        year: nowParts.year,
        leapDayBirthday: policy,
    });
    const today = {
        year: nowParts.year,
        month: nowParts.month,
        day: nowParts.day,
    };
    if (compareCalendarDates({ left: today, right: anniversary }) < 0) {
        years -= 1;
    }

    const afterYears = anniversaryDate({
        birth: birthParts,
        year: birthParts.year + years,
        leapDayBirthday: policy,
    });
    let months = 0;
    let cursor = afterYears;
    while (months < 12) {
        const next = addGregorianMonths({
            functionName: "getAgeAsDuration",
            year: cursor.year,
            month: cursor.month,
            day: cursor.day,
            monthCount: 1,
            overflow: "constrain",
        });
        if (compareCalendarDates({ left: next, right: today }) > 0) {
            break;
        }
        cursor = next;
        months += 1;
    }

    const dayStart = dateNumber(cursor);
    const todayNumber = dateNumber(today);
    const days = Math.round((todayNumber - dayStart) / MILLISECONDS_PER_DAY);
    const duration: DurationType = {};
    if (years !== 0) {
        duration.years = years;
    }

    if (months !== 0) {
        duration.months = months;
    }

    if (days !== 0) {
        duration.days = days;
    }

    return duration;
}

/** @returns UTC midnight of that date, used only to count days. */
function dateNumber(date: {
    year: number;
    month: number;
    day: number;
}): number {
    return UTCEpochMilliseconds({
        year: date.year,
        monthIndex: date.month - 1,
        day: date.day,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
    });
}

/** @param timeZone - Zone for a date-only override. */
function readNow({
    now,
    timeZone,
}: {
    now: unknown;
    timeZone: string;
}): Date | undefined {
    if (now === undefined) return new Date(Date.now());

    return readDateInput({
        functionName: "getAgeAsDuration",
        value: now,
        timeZone,
    });
}
