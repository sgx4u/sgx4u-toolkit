import type { LeapDayBirthdayType } from "./get-age.type.js";
import {
    anniversaryDate,
    compareCalendarDates,
} from "../utils/anniversary.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import { rangeError } from "../utils/error.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetAgeArgumentsType } from "./get-age.type.js";

/**
 * Returns the number of completed years since a birth date.
 *
 * The count uses calendar days in the zone. A February 29 birthday is
 * reached on March 1 in a common year unless the option says February 28.
 *
 * @returns Completed years, or `undefined` when the inputs are not usable.
 * @throws {@link RangeError} When `leapDayBirthdayInCommonYears` is unknown, or `timeZone` is not usable.
 * @example
 * getAge({ birthDate: "2000-02-29", now: "2021-03-01T00:00:00Z", timeZone: "UTC" }); // 21
 */
export function getAge({
    birthDate,
    now,
    timeZone,
    leapDayBirthdayInCommonYears,
}: GetAgeArgumentsType): number | undefined {
    const zone = resolveTimeZone({ functionName: "getAge", timeZone });
    const birth = readDateInput({
        functionName: "getAge",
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
    if (
        compareCalendarDates({
            left: {
                year: nowParts.year,
                month: nowParts.month,
                day: nowParts.day,
            },
            right: anniversary,
        }) < 0
    ) {
        years -= 1;
    }

    return years;
}

/**
 * @returns `"march-1"` when the option is omitted.
 * @throws {@link RangeError} When the value is not one of the two policies.
 */
export function readLeapDayPolicy(
    value: LeapDayBirthdayType | undefined,
): LeapDayBirthdayType {
    if (value === undefined) return "march-1";
    if (value !== "march-1" && value !== "february-28") {
        throw rangeError({
            functionName: "getAge",
            argumentName: "leapDayBirthdayInCommonYears",
            requirement: `"march-1" or "february-28"`,
            value,
        });
    }

    return value;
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

    return readDateInput({ functionName: "getAge", value: now, timeZone });
}
