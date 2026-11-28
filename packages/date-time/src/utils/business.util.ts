import type { BusinessCalendarType } from "../types/business.type.js";
import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import type {
    TimeOfDayType,
    TimeRangeType,
    WeekdayType,
} from "../types/time.type.js";
import { compareTimesOfDay } from "../compare-times-of-day/compare-times-of-day.js";
import { isTimeOfDayInRange } from "../is-time-of-day-in-range/is-time-of-day-in-range.js";
import { parseTimeOfDay } from "../parse-time-of-day/parse-time-of-day.js";
import { addDurationToInstant, startOfInstant } from "./arithmetic.util.js";
import {
    assertBusinessHours,
    assertWorkingDays,
} from "./business-config.util.js";
import { resolveDateInput } from "./date-input.util.js";
import { isDateValue } from "./date-value.util.js";
import { rangeError, typeError } from "./error.util.js";
import {
    instantFromWallTime,
    readDateParts,
    resolveTimeZone,
} from "./time-zone.util.js";

const defaultWorkingDays: readonly WeekdayType[] = [1, 2, 3, 4, 5];
const defaultWorkingHours: readonly TimeRangeType[] = [
    { start: "09:00", end: "17:00" },
];
const maximumClosedDays = 3_660;

/** A business calendar with its defaults filled in. */
export type ResolvedBusinessCalendarType = {
    weekendDays: readonly WeekdayType[];
    holidays: readonly (ConfiguredHolidayType | DateInputType)[];
    workingHours: readonly TimeRangeType[];
    timeZone: string;
};

/** @param calendar - The caller's calendar, or `undefined` for the defaults. */
export function resolveBusinessCalendar(
    calendar: BusinessCalendarType | undefined,
): ResolvedBusinessCalendarType {
    const workingDays =
        calendar?.workingDays === undefined
            ? defaultWorkingDays
            : assertWorkingDays(calendar.workingDays);

    return {
        weekendDays: weekendFromWorkingDays(workingDays),
        holidays: calendar?.holidays ?? [],
        workingHours: assertBusinessHours(
            calendar?.businessHours ?? defaultWorkingHours,
        ),
        timeZone: resolveTimeZone({ timeZone: calendar?.timeZone }),
    };
}

/**
 * Weekend days are the ISO weekdays that are not working days.
 *
 * @returns The closed weekdays, from Monday through Sunday.
 */
function weekendFromWorkingDays(
    workingDays: readonly WeekdayType[],
): WeekdayType[] {
    const weekend: WeekdayType[] = [];
    for (const day of [1, 2, 3, 4, 5, 6, 7] as const) {
        if (!workingDays.includes(day)) {
            weekend.push(day);
        }
    }

    return weekend;
}

/** Whether a calendar day is a business day. */
export function isBusinessInstant({
    epochMilliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): boolean {
    const parts = readDateParts({
        epochMilliseconds,
        timeZone: calendar.timeZone,
    });
    if (calendar.weekendDays.includes(parts.weekday)) return false;

    return !matchesHoliday({ parts, calendar });
}

/**
 * Moves a whole number of business days, keeping the time of day.
 *
 * Zero returns the same instant. Otherwise each step moves one calendar
 * day. A start on a non-business day does not count; the first counted
 * step is the next business day in that direction.
 *
 * @param amount - Business days to move. Negative moves backward.
 * @throws {@link RangeError} When 3660 consecutive days have no business day.
 */
export function addBusinessInstant({
    epochMilliseconds,
    amount,
    calendar,
}: {
    epochMilliseconds: number;
    amount: number;
    calendar: ResolvedBusinessCalendarType;
}): number {
    if (amount === 0) return epochMilliseconds;

    const direction = amount > 0 ? 1 : -1;
    let remaining = Math.abs(amount);
    let cursor = epochMilliseconds;
    let closedRun = 0;
    while (remaining > 0) {
        cursor = addDurationToInstant({
            epochMilliseconds: cursor,
            duration: { days: direction },
            timeZone: calendar.timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
        if (isBusinessInstant({ epochMilliseconds: cursor, calendar })) {
            remaining -= 1;
            closedRun = 0;
            continue;
        }
        closedRun += 1;
        if (closedRun > maximumClosedDays) {
            throw new RangeError(
                "`calendar` must contain a business day; received 3660 consecutive non-business days.",
            );
        }
    }

    return cursor;
}

function matchesHoliday({
    parts,
    calendar,
}: {
    parts: { year: number; month: number; day: number };
    calendar: ResolvedBusinessCalendarType;
}): boolean {
    const holidays = calendar.holidays;
    if (!Array.isArray(holidays)) {
        throw typeError({
            argumentName: "holidays",
            requirement: "an array of { date, name? }",
            value: holidays,
        });
    }

    for (const holiday of holidays) {
        const holidayParts = readDateParts({
            epochMilliseconds: resolveDateInput({
                value: holidayDate(holiday),
                argumentName: "holidays",
                timeZone: calendar.timeZone,
            }).getTime(),
            timeZone: calendar.timeZone,
        });
        if (
            holidayParts.year === parts.year &&
            holidayParts.month === parts.month &&
            holidayParts.day === parts.day
        ) {
            return true;
        }
    }

    return false;
}

function holidayDate(
    holiday: ConfiguredHolidayType | DateInputType,
): DateInputType {
    if (
        isDateValue(holiday) ||
        typeof holiday === "string" ||
        typeof holiday === "number"
    ) {
        return holiday;
    }

    return holiday.date;
}

/**
 * Start of the next or previous business day.
 *
 * @param direction - `1` moves forward and `-1` moves backward.
 * @throws {@link RangeError} When 3660 consecutive days have no business day.
 */
export function adjacentBusinessDayStart({
    epochMilliseconds,
    direction,
    calendar,
}: {
    epochMilliseconds: number;
    direction: 1 | -1;
    calendar: ResolvedBusinessCalendarType;
}): number {
    let cursor = startOfInstant({
        epochMilliseconds,
        unit: "day",
        timeZone: calendar.timeZone,
        weekStartsOn: 1,
    });
    let closedRun = 0;
    while (closedRun <= maximumClosedDays) {
        cursor = addDurationToInstant({
            epochMilliseconds: cursor,
            duration: { days: direction },
            timeZone: calendar.timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
        if (isBusinessInstant({ epochMilliseconds: cursor, calendar })) {
            return cursor;
        }
        closedRun += 1;
    }

    throw closedCalendarError();
}

/**
 * Business days in `[earlier, later)` by calendar day.
 *
 * @returns The signed count. The calendar day of `later` is excluded.
 */
export function businessDaysBetween({
    laterEpoch,
    earlierEpoch,
    calendar,
}: {
    laterEpoch: number;
    earlierEpoch: number;
    calendar: ResolvedBusinessCalendarType;
}): number {
    const sign = laterEpoch >= earlierEpoch ? 1 : -1;
    const start = startOfInstant({
        epochMilliseconds: Math.min(laterEpoch, earlierEpoch),
        unit: "day",
        timeZone: calendar.timeZone,
        weekStartsOn: 1,
    });
    const end = startOfInstant({
        epochMilliseconds: Math.max(laterEpoch, earlierEpoch),
        unit: "day",
        timeZone: calendar.timeZone,
        weekStartsOn: 1,
    });
    let cursor = start;
    let count = 0;
    let closedRun = 0;
    while (cursor < end) {
        if (isBusinessInstant({ epochMilliseconds: cursor, calendar })) {
            count += 1;
            closedRun = 0;
        } else {
            closedRun += 1;
            if (closedRun > maximumClosedDays) {
                throw closedCalendarError();
            }
        }
        cursor = addDurationToInstant({
            epochMilliseconds: cursor,
            duration: { days: 1 },
            timeZone: calendar.timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
    }

    return sign * count;
}

/**
 * Whether an instant is inside working hours on a business day.
 *
 * An empty `workingHours` list means the whole business day counts.
 */
export function isInsideWorkingHours({
    epochMilliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): boolean {
    return workingSegment({ epochMilliseconds, calendar }) !== undefined;
}

/**
 * The instant itself when it is open, otherwise the next opening.
 *
 * @throws {@link RangeError} When 3660 consecutive days have no business day.
 */
export function nextBusinessOpening({
    epochMilliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): number {
    if (isInsideWorkingHours({ epochMilliseconds, calendar })) {
        return epochMilliseconds;
    }

    let day = startOfInstant({
        epochMilliseconds,
        unit: "day",
        timeZone: calendar.timeZone,
        weekStartsOn: 1,
    });
    let closedRun = 0;
    for (let step = 0; step <= maximumClosedDays; step += 1) {
        if (isBusinessInstant({ epochMilliseconds: day, calendar })) {
            closedRun = 0;
            const opening = earliestOpeningOnOrAfter({
                dayStart: day,
                earliest: epochMilliseconds,
                calendar,
            });
            if (opening !== undefined) return opening;
        } else {
            closedRun += 1;
            if (closedRun > maximumClosedDays) {
                throw closedCalendarError();
            }
        }
        day = addDurationToInstant({
            epochMilliseconds: day,
            duration: { days: 1 },
            timeZone: calendar.timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
    }

    throw closedCalendarError();
}

/**
 * Moves by working time only.
 *
 * @param milliseconds - Signed working time. Calendar units are rejected by the caller.
 * @throws {@link RangeError} When 3660 consecutive days have no business day.
 */
export function addBusinessMilliseconds({
    epochMilliseconds,
    milliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    milliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): number {
    if (milliseconds === 0) return epochMilliseconds;
    if (milliseconds > 0) {
        return moveForwardThroughBusinessHours({
            epochMilliseconds,
            milliseconds,
            calendar,
        });
    }

    return moveBackwardThroughBusinessHours({
        epochMilliseconds,
        milliseconds: -milliseconds,
        calendar,
    });
}

/**
 * Working hours between two instants.
 *
 * @returns Signed hours. A fraction is a partial hour.
 */
export function businessHoursBetween({
    laterEpoch,
    earlierEpoch,
    calendar,
}: {
    laterEpoch: number;
    earlierEpoch: number;
    calendar: ResolvedBusinessCalendarType;
}): number {
    const sign = laterEpoch >= earlierEpoch ? 1 : -1;
    const start = Math.min(laterEpoch, earlierEpoch);
    const end = Math.max(laterEpoch, earlierEpoch);
    let cursor = start;
    let total = 0;
    let steps = 0;
    while (cursor < end) {
        const opening = nextBusinessOpening({
            epochMilliseconds: cursor,
            calendar,
        });
        if (opening >= end) {
            break;
        }

        const segment = workingSegment({
            epochMilliseconds: opening,
            calendar,
        });
        if (segment === undefined) {
            break;
        }

        const pieceEnd = Math.min(segment.end, end);
        total += pieceEnd - opening;
        cursor = segment.end;
        steps += 1;
        if (steps > maximumClosedDays) {
            throw closedCalendarError();
        }
    }

    return (sign * total) / 3_600_000;
}

/** @param milliseconds - Positive working time. */
function moveForwardThroughBusinessHours({
    epochMilliseconds,
    milliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    milliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): number {
    let remaining = milliseconds;
    let cursor = nextBusinessOpening({ epochMilliseconds, calendar });
    let steps = 0;
    while (remaining > 0) {
        const segment = workingSegment({ epochMilliseconds: cursor, calendar });
        if (segment === undefined) {
            cursor = nextBusinessOpening({
                epochMilliseconds: cursor,
                calendar,
            });
            continue;
        }

        const available = segment.end - cursor;
        if (remaining <= available) return cursor + remaining;

        remaining -= available;
        cursor = nextBusinessOpening({
            epochMilliseconds: segment.end,
            calendar,
        });
        steps += 1;
        if (steps > maximumClosedDays) {
            throw closedCalendarError();
        }
    }

    return cursor;
}

/** @param milliseconds - Positive working time to move backward. */
function moveBackwardThroughBusinessHours({
    epochMilliseconds,
    milliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    milliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): number {
    let remaining = milliseconds;
    let cursor = epochMilliseconds;
    let steps = 0;
    while (remaining > 0) {
        const segment = workingSegment({ epochMilliseconds: cursor, calendar });
        if (segment !== undefined && cursor > segment.start) {
            const available = cursor - segment.start;
            if (remaining <= available) return cursor - remaining;

            remaining -= available;
            cursor = segment.start;
            continue;
        }

        const previous = previousWorkingSegment({
            epochMilliseconds: cursor,
            calendar,
        });
        const available = previous.end - previous.start;
        if (remaining <= available) return previous.end - remaining;

        remaining -= available;
        cursor = previous.start;
        steps += 1;
        if (steps > maximumClosedDays) {
            throw closedCalendarError();
        }
    }

    return cursor;
}

/**
 * The latest working segment that ends at or before an instant.
 *
 * @param epochMilliseconds - The exclusive upper bound.
 * @throws {@link RangeError} When no earlier business day exists within the guard.
 */
function previousWorkingSegment({
    epochMilliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): { start: number; end: number } {
    let day = startOfInstant({
        epochMilliseconds,
        unit: "day",
        timeZone: calendar.timeZone,
        weekStartsOn: 1,
    });
    let closedRun = 0;
    for (let step = 0; step <= maximumClosedDays; step += 1) {
        const segments = segmentsTouchingDay({ dayStart: day, calendar });
        let best: { start: number; end: number } | undefined;
        for (const segment of segments) {
            if (
                segment.end <= epochMilliseconds &&
                segment.start < epochMilliseconds
            ) {
                if (best === undefined || segment.end > best.end) {
                    best = segment;
                }
            }
        }

        if (best !== undefined) return best;
        if (!isBusinessInstant({ epochMilliseconds: day, calendar })) {
            closedRun += 1;
            if (closedRun > maximumClosedDays) {
                throw closedCalendarError();
            }
        } else {
            closedRun = 0;
        }
        day = addDurationToInstant({
            epochMilliseconds: day,
            duration: { days: -1 },
            timeZone: calendar.timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
    }

    throw closedCalendarError();
}

/**
 * Working segments that occur on a calendar day, including a previous
 * overnight range that ends this morning.
 */
function segmentsTouchingDay({
    dayStart,
    calendar,
}: {
    dayStart: number;
    calendar: ResolvedBusinessCalendarType;
}): { start: number; end: number }[] {
    const nextDay = addDurationToInstant({
        epochMilliseconds: dayStart,
        duration: { days: 1 },
        timeZone: calendar.timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
    const segments: { start: number; end: number }[] = [];
    if (calendar.workingHours.length === 0) {
        if (isBusinessInstant({ epochMilliseconds: dayStart, calendar })) {
            segments.push({ start: dayStart, end: nextDay });
        }

        return segments;
    }

    if (isBusinessInstant({ epochMilliseconds: dayStart, calendar })) {
        for (const range of readRanges(calendar)) {
            if (range.overnight) {
                segments.push({
                    start: timeOnDay({ dayStart, time: range.start, calendar }),
                    end: nextDay,
                });
            } else {
                segments.push({
                    start: timeOnDay({ dayStart, time: range.start, calendar }),
                    end: timeOnDay({ dayStart, time: range.end, calendar }),
                });
            }
        }
    }

    const previousDay = addDurationToInstant({
        epochMilliseconds: dayStart,
        duration: { days: -1 },
        timeZone: calendar.timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
    if (isBusinessInstant({ epochMilliseconds: previousDay, calendar })) {
        for (const range of readRanges(calendar)) {
            if (range.overnight) {
                segments.push({
                    start: dayStart,
                    end: timeOnDay({ dayStart, time: range.end, calendar }),
                });
            }
        }
    }

    return segments;
}

function closedCalendarError(): RangeError {
    return new RangeError(
        "`calendar` must contain a business day; received 3660 consecutive non-business days.",
    );
}

/**
 * The working segment that contains an instant, if it is open.
 *
 * @returns The segment, or `undefined` when the instant is closed.
 */
function workingSegment({
    epochMilliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): { start: number; end: number } | undefined {
    const day = startOfInstant({
        epochMilliseconds,
        unit: "day",
        timeZone: calendar.timeZone,
        weekStartsOn: 1,
    });
    const nextDay = addDurationToInstant({
        epochMilliseconds: day,
        duration: { days: 1 },
        timeZone: calendar.timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
    if (calendar.workingHours.length === 0) {
        return isBusinessInstant({ epochMilliseconds, calendar })
            ? { start: day, end: nextDay }
            : undefined;
    }

    const time = timeOn({ epochMilliseconds, calendar });
    if (isBusinessInstant({ epochMilliseconds, calendar })) {
        for (const range of readRanges(calendar)) {
            if (!range.overnight && containsDaytime({ time, range })) {
                return {
                    start: timeOnDay({
                        dayStart: day,
                        time: range.start,
                        calendar,
                    }),
                    end: timeOnDay({
                        dayStart: day,
                        time: range.end,
                        calendar,
                    }),
                };
            }

            if (
                range.overnight &&
                compareTimesOfDay({ first: time, second: range.start })! >= 0
            ) {
                return {
                    start: timeOnDay({
                        dayStart: day,
                        time: range.start,
                        calendar,
                    }),
                    end: nextDay,
                };
            }
        }
    }

    const previousDay = addDurationToInstant({
        epochMilliseconds: day,
        duration: { days: -1 },
        timeZone: calendar.timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
    if (isBusinessInstant({ epochMilliseconds: previousDay, calendar })) {
        for (const range of readRanges(calendar)) {
            if (
                range.overnight &&
                compareTimesOfDay({ first: time, second: range.end })! < 0
            ) {
                return {
                    start: day,
                    end: timeOnDay({
                        dayStart: day,
                        time: range.end,
                        calendar,
                    }),
                };
            }
        }
    }

    return undefined;
}

/** @param earliest - Openings before this instant are ignored. */
function earliestOpeningOnOrAfter({
    dayStart,
    earliest,
    calendar,
}: {
    dayStart: number;
    earliest: number;
    calendar: ResolvedBusinessCalendarType;
}): number | undefined {
    const nextDay = addDurationToInstant({
        epochMilliseconds: dayStart,
        duration: { days: 1 },
        timeZone: calendar.timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
    if (calendar.workingHours.length === 0) {
        return dayStart >= earliest ? dayStart : undefined;
    }

    let earliestOpening: number | undefined;
    for (const range of readRanges(calendar)) {
        const opening = timeOnDay({ dayStart, time: range.start, calendar });
        if (
            opening >= earliest &&
            (earliestOpening === undefined || opening < earliestOpening)
        ) {
            earliestOpening = opening;
        }

        if (range.overnight && dayStart >= earliest && dayStart < nextDay) {
            const morning = dayStart;
            if (earliestOpening === undefined || morning < earliestOpening) {
                earliestOpening =
                    morning >= earliest ? morning : earliestOpening;
            }
        }
    }

    return earliestOpening;
}

/** A working window with its bounds parsed. */
type ParsedWorkingRangeType = {
    start: TimeOfDayType;
    end: TimeOfDayType;
    overnight: boolean;
};

function readRanges(
    calendar: ResolvedBusinessCalendarType,
): ParsedWorkingRangeType[] {
    return calendar.workingHours.map((range) => {
        const start = parseTimeOfDay(
            typeof range.start === "string"
                ? range.start
                : formatBound(range.start),
        );
        const end = parseTimeOfDay(
            typeof range.end === "string" ? range.end : formatBound(range.end),
        );
        if (start === undefined || end === undefined) {
            throw rangeError({
                argumentName: "businessHours",
                requirement: "ranges of HH:mm",
                value: range,
            });
        }

        return {
            start,
            end,
            overnight: compareTimesOfDay({ first: end, second: start })! <= 0,
        };
    });
}

function formatBound(time: TimeOfDayType): string {
    return `${pad(time.hour)}:${pad(time.minute)}:${pad(time.second)}.${String(time.millisecond).padStart(3, "0")}`;
}

/**
 * @param value - A number from 0 to 59.
 * @returns Two digits.
 */
function pad(value: number): string {
    return String(value).padStart(2, "0");
}

function timeOn({
    epochMilliseconds,
    calendar,
}: {
    epochMilliseconds: number;
    calendar: ResolvedBusinessCalendarType;
}): TimeOfDayType {
    const parts = readDateParts({
        epochMilliseconds,
        timeZone: calendar.timeZone,
    });

    return {
        hour: parts.hour,
        minute: parts.minute,
        second: parts.second,
        millisecond: parts.millisecond,
    };
}

function timeOnDay({
    dayStart,
    time,
    calendar,
}: {
    dayStart: number;
    time: TimeOfDayType;
    calendar: ResolvedBusinessCalendarType;
}): number {
    const parts = readDateParts({
        epochMilliseconds: dayStart,
        timeZone: calendar.timeZone,
    });

    return instantFromWallTime({
        parts: {
            year: parts.year,
            month: parts.month,
            day: parts.day,
            hour: time.hour,
            minute: time.minute,
            second: time.second,
            millisecond: time.millisecond,
        },
        timeZone: calendar.timeZone,
        disambiguation: "compatible",
    });
}

function containsDaytime({
    time,
    range,
}: {
    time: TimeOfDayType;
    range: ParsedWorkingRangeType;
}): boolean {
    return isTimeOfDayInRange({
        time,
        range: { start: range.start, end: range.end },
    });
}
