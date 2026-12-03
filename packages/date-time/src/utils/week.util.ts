import type { WeekdayType } from "../types/time.type.js";
import type { LocaleWeekInfoType } from "../types/calendar-grid.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import {
    addGregorianDays,
    ISOWeekdayNumber,
    UTCEpochMilliseconds,
} from "./gregorian.util.js";

/** How many ISO weeks a year contains. */
export function ISOWeeksInYear(year: number): 52 | 53 {
    const december28 = ISOWeekOfDate({ year, month: 12, day: 28 });
    return december28.week === 53 ? 53 : 52;
}

/**
 * Week of the month, from 1 through 6.
 *
 * @param month - Month from 1 through 12.
 * @param weekStartsOn - ISO weekday that starts the week.
 */
export function weekOfMonth({
    year,
    month,
    day,
    weekStartsOn,
}: {
    year: number;
    month: number;
    day: number;
    weekStartsOn: WeekdayType;
}): number {
    const firstWeekday = ISOWeekdayNumber({ year, month, day: 1 });
    const leadingDays = (firstWeekday - weekStartsOn + 7) % 7;
    return Math.floor((day + leadingDays - 1) / 7) + 1;
}

/**
 * Day of the year, from 1 through 366.
 *
 * @param month - Month from 1 through 12.
 */
export function dayOfYear({
    year,
    month,
    day,
}: {
    year: number;
    month: number;
    day: number;
}): number {
    const start = UTCEpochMilliseconds({
        year,
        monthIndex: 0,
        day: 1,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
    });
    const current = UTCEpochMilliseconds({
        year,
        monthIndex: month - 1,
        day,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
    });

    return Math.round((current - start) / MILLISECONDS_PER_DAY) + 1;
}

/**
 * Week rules for a locale, or the ISO defaults when the runtime has none.
 *
 * @param locale - A BCP 47 tag. Omit it to use the runtime locale.
 */
export function localeWeekInfo(locale?: string): LocaleWeekInfoType {
    try {
        const tag =
            locale ?? new Intl.DateTimeFormat().resolvedOptions().locale;
        const intlLocale = new Intl.Locale(tag);
        const info = readWeekInfo(intlLocale);
        if (info !== undefined) return info;
    } catch {
        // The runtime locale can be missing week data. The ISO defaults apply.
    }

    return {
        firstDay: 1,
        weekendDays: [6, 7],
        minimumDaysInFirstWeek: 4,
    };
}

/**
 * ISO week and week-year of a calendar date.
 *
 * Week 1 is the week that contains the first Thursday of the year. The
 * result can belong to the previous or next calendar year.
 *
 * @param month - Month from 1 through 12.
 * @returns The ISO week, from 1 through 53, and the week-year.
 */
export function ISOWeekOfDate({
    year,
    month,
    day,
}: {
    year: number;
    month: number;
    day: number;
}): { week: number; weekYear: number } {
    return weekOfDate({
        year,
        month,
        day,
        weekStartsOn: 1,
        minimumDaysInFirstWeek: 4,
    });
}

/**
 * @param intlLocale - A locale that may know its week rules.
 * @returns Normalized week rules, or `undefined` when the runtime has none.
 */
function readWeekInfo(intlLocale: Intl.Locale): LocaleWeekInfoType | undefined {
    const localeWithWeek = intlLocale as Intl.Locale & {
        getWeekInfo?: () => RuntimeWeekInfoType;
        weekInfo?: RuntimeWeekInfoType;
    };
    const info =
        typeof localeWithWeek.getWeekInfo === "function"
            ? localeWithWeek.getWeekInfo()
            : localeWithWeek.weekInfo;
    if (info?.firstDay === undefined || !Array.isArray(info.weekend)) {
        return undefined;
    }

    const firstDay = normalizeWeekday(info.firstDay);
    const weekendDays = info.weekend.map((day) => normalizeWeekday(day));
    const minimum = info.minimalDays ?? info.minimumDays ?? 4;
    if (
        firstDay === undefined ||
        weekendDays.some((day) => day === undefined)
    ) {
        return undefined;
    }

    return {
        firstDay,
        weekendDays: weekendDays.filter(
            (day): day is WeekdayType => day !== undefined,
        ),
        minimumDaysInFirstWeek: minimum,
    };
}

/**
 * Week number for a week start and a minimum first-week length.
 *
 * @param month - Month from 1 through 12.
 * @param weekStartsOn - ISO weekday that starts the week.
 */
export function weekOfDate({
    year,
    month,
    day,
    weekStartsOn,
    minimumDaysInFirstWeek,
}: {
    year: number;
    month: number;
    day: number;
    weekStartsOn: WeekdayType;
    minimumDaysInFirstWeek: number;
}): { week: number; weekYear: number } {
    const weekStart = startOfWeek({ year, month, day, weekStartsOn });
    const thisYearStart = startOfWeekOne({
        year,
        weekStartsOn,
        minimumDaysInFirstWeek,
    });
    if (compareCalendar({ left: weekStart, right: thisYearStart }) < 0) {
        const previousStart = startOfWeekOne({
            year: year - 1,
            weekStartsOn,
            minimumDaysInFirstWeek,
        });

        return {
            week: weekNumber({ weekOne: previousStart, weekStart }),
            weekYear: year - 1,
        };
    }

    const nextYearStart = startOfWeekOne({
        year: year + 1,
        weekStartsOn,
        minimumDaysInFirstWeek,
    });
    if (compareCalendar({ left: weekStart, right: nextYearStart }) >= 0) {
        return { week: 1, weekYear: year + 1 };
    }

    return {
        week: weekNumber({ weekOne: thisYearStart, weekStart }),
        weekYear: year,
    };
}

/**
 * @param day - A weekday number that might already be ISO.
 * @returns The ISO weekday, or `undefined` when the number is outside 1 through 7.
 */
function normalizeWeekday(day: number): WeekdayType | undefined {
    if (day === 0) return 7;
    if (day >= 1 && day <= 7) return day as WeekdayType;

    return undefined;
}

/**
 * @param month - Month from 1 through 12.
 * @param weekStartsOn - ISO weekday that starts the week.
 */
function startOfWeek({
    year,
    month,
    day,
    weekStartsOn,
}: {
    year: number;
    month: number;
    day: number;
    weekStartsOn: WeekdayType;
}): { year: number; month: number; day: number } {
    const weekday = ISOWeekdayNumber({ year, month, day });
    const distance = (weekday - weekStartsOn + 7) % 7;
    return addGregorianDays({ year, month, day, dayCount: -distance });
}

/**
 * @param weekStartsOn - ISO weekday that starts the week.
 * @param minimumDaysInFirstWeek - Days of `year` the first week must contain.
 */
function startOfWeekOne({
    year,
    weekStartsOn,
    minimumDaysInFirstWeek,
}: {
    year: number;
    weekStartsOn: WeekdayType;
    minimumDaysInFirstWeek: number;
}): { year: number; month: number; day: number } {
    const januaryWeekday = ISOWeekdayNumber({ year, month: 1, day: 1 });
    const daysBefore = (januaryWeekday - weekStartsOn + 7) % 7;
    const daysInYear = 7 - daysBefore;
    if (daysInYear >= minimumDaysInFirstWeek) {
        return addGregorianDays({
            year,
            month: 1,
            day: 1,
            dayCount: -daysBefore,
        });
    }

    return addGregorianDays({ year, month: 1, day: 1, dayCount: daysInYear });
}

/** Week fields as `Intl.Locale` exposes them, under either name. */
type RuntimeWeekInfoType = {
    firstDay?: number;
    weekend?: readonly number[];
    minimalDays?: number;
    minimumDays?: number;
};

/** @returns Negative when `left` is earlier. */
function compareCalendar({
    left,
    right,
}: {
    left: { year: number; month: number; day: number };
    right: { year: number; month: number; day: number };
}): number {
    if (left.year !== right.year) return left.year - right.year;
    if (left.month !== right.month) return left.month - right.month;

    return left.day - right.day;
}

/** @param weekOne - The start of week 1. */
function weekNumber({
    weekOne,
    weekStart,
}: {
    weekOne: { year: number; month: number; day: number };
    weekStart: { year: number; month: number; day: number };
}): number {
    const origin = UTCEpochMilliseconds({
        year: weekOne.year,
        monthIndex: weekOne.month - 1,
        day: weekOne.day,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
    });
    const current = UTCEpochMilliseconds({
        year: weekStart.year,
        monthIndex: weekStart.month - 1,
        day: weekStart.day,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
    });

    return Math.round((current - origin) / (7 * MILLISECONDS_PER_DAY)) + 1;
}
