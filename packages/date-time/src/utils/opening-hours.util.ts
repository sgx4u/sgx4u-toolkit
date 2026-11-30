import type { WeeklyScheduleType } from "../types/schedule.type.js";
import type {
    CalendarDateType,
    TimeOfDayType,
    TimeRangeType,
} from "../types/time.type.js";
import { compareTimesOfDay } from "../compare-times-of-day/compare-times-of-day.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { parseTimeOfDay } from "../parse-time-of-day/parse-time-of-day.js";
import { addDurationToInstant, startOfInstant } from "./arithmetic.util.js";
import { rangeError } from "./error.util.js";
import { instantFromWallTime, readDateParts } from "./time-zone.util.js";

const searchDays = 400;

/** One open interval produced by a weekly schedule. */
type OpenSegmentType = {
    start: number;
    end: number;
};

/**
 * Whether a schedule is open at an instant.
 *
 * A closure removes that calendar day and any overnight range that starts
 * on it. An overnight range from the previous day still covers this morning
 * when today itself is not closed.
 */
export function scheduleIsOpen({
    epochMilliseconds,
    schedule,
    timeZone,
    functionName,
}: {
    epochMilliseconds: number;
    schedule: WeeklyScheduleType;
    timeZone: string;
    functionName: string;
}): boolean {
    return (
        segmentContaining({
            epochMilliseconds,
            schedule,
            timeZone,
            functionName,
        }) !== undefined
    );
}

/**
 * The next time the schedule opens.
 *
 * @returns The next opening, or `undefined` when none exists within 400 days.
 */
export function nextOpening({
    epochMilliseconds,
    schedule,
    timeZone,
    functionName,
}: {
    epochMilliseconds: number;
    schedule: WeeklyScheduleType;
    timeZone: string;
    functionName: string;
}): number | undefined {
    return nextSegment({ epochMilliseconds, schedule, timeZone, functionName })
        ?.start;
}

/**
 * The next time the schedule closes.
 *
 * When the instant is open, this is the end of the current open interval.
 * Otherwise it is the end of the next one.
 *
 * @returns The next closing, or `undefined` when none exists within 400 days.
 */
export function nextClosing({
    epochMilliseconds,
    schedule,
    timeZone,
    functionName,
}: {
    epochMilliseconds: number;
    schedule: WeeklyScheduleType;
    timeZone: string;
    functionName: string;
}): number | undefined {
    const current = segmentContaining({
        epochMilliseconds,
        schedule,
        timeZone,
        functionName,
    });
    if (current !== undefined) return current.end;

    return nextSegment({ epochMilliseconds, schedule, timeZone, functionName })
        ?.end;
}

function segmentContaining({
    epochMilliseconds,
    schedule,
    timeZone,
    functionName,
}: {
    epochMilliseconds: number;
    schedule: WeeklyScheduleType;
    timeZone: string;
    functionName: string;
}): OpenSegmentType | undefined {
    const day = startOfInstant({
        functionName: functionName,
        epochMilliseconds,
        unit: "day",
        timeZone,
        weekStartsOn: 1,
    });
    const previous = addDurationToInstant({
        functionName: functionName,
        epochMilliseconds: day,
        duration: { days: -1 },
        timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
    for (const segment of segmentsStartingOn({
        functionName,
        dayStart: day,
        schedule,
        timeZone,
    }).concat(
        segmentsStartingOn({
            functionName,
            dayStart: previous,
            schedule,
            timeZone,
        }),
    )) {
        if (
            epochMilliseconds >= segment.start &&
            epochMilliseconds < segment.end
        ) {
            return segment;
        }
    }

    return undefined;
}

/** @returns The next segment whose start is not before the instant. */
function nextSegment({
    epochMilliseconds,
    schedule,
    timeZone,
    functionName,
}: {
    epochMilliseconds: number;
    schedule: WeeklyScheduleType;
    timeZone: string;
    functionName: string;
}): OpenSegmentType | undefined {
    let day = startOfInstant({
        functionName: functionName,
        epochMilliseconds,
        unit: "day",
        timeZone,
        weekStartsOn: 1,
    });
    let earliest: OpenSegmentType | undefined;
    for (let step = 0; step <= searchDays; step += 1) {
        for (const segment of segmentsStartingOn({
            functionName,
            dayStart: day,
            schedule,
            timeZone,
        })) {
            if (segment.start < epochMilliseconds) {
                continue;
            }

            if (earliest === undefined || segment.start < earliest.start) {
                earliest = segment;
            }
        }

        if (
            earliest !== undefined &&
            earliest.start < day + MILLISECONDS_PER_DAY * 2
        )
            return earliest;
        day = addDurationToInstant({
            functionName: functionName,
            epochMilliseconds: day,
            duration: { days: 1 },
            timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
    }

    return earliest;
}

/**
 * Open segments that start on a calendar day.
 *
 * An overnight range is one segment from its start through the next morning.
 * A closure on this day removes them.
 */
function segmentsStartingOn({
    dayStart,
    schedule,
    timeZone,
    functionName,
}: {
    dayStart: number;
    schedule: WeeklyScheduleType;
    timeZone: string;
    functionName: string;
}): OpenSegmentType[] {
    const parts = readDateParts({ epochMilliseconds: dayStart, timeZone });
    if (isClosure({ date: parts, closures: schedule.closures })) return [];

    const ranges = schedule.hours[parts.weekday] ?? [];
    const nextDay = addDurationToInstant({
        functionName: functionName,
        epochMilliseconds: dayStart,
        duration: { days: 1 },
        timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
    const segments: OpenSegmentType[] = [];
    for (const range of ranges) {
        const bounds = readRange({ range, functionName });
        const start = timeOnDay({
            functionName: functionName,
            dayStart,
            time: bounds.start,
            timeZone,
        });
        const compared = compareTimesOfDay({
            first: bounds.end,
            second: bounds.start,
        });
        if (compared !== undefined && compared > 0) {
            segments.push({
                start,
                end: timeOnDay({
                    functionName: functionName,
                    dayStart,
                    time: bounds.end,
                    timeZone,
                }),
            });
        } else {
            const nextParts = readDateParts({
                epochMilliseconds: nextDay,
                timeZone,
            });
            if (isClosure({ date: nextParts, closures: schedule.closures })) {
                segments.push({ start, end: nextDay });
            } else {
                segments.push({
                    start,
                    end: timeOnDay({
                        functionName: functionName,
                        dayStart: nextDay,
                        time: bounds.end,
                        timeZone,
                    }),
                });
            }
        }
    }

    return mergeSegments(segments);
}

/** @param closures - Whole days that are closed. */
function isClosure({
    date,
    closures,
}: {
    date: CalendarDateType;
    closures: readonly CalendarDateType[] | undefined;
}): boolean {
    return (closures ?? []).some(
        (closure) =>
            closure.year === date.year &&
            closure.month === date.month &&
            closure.day === date.day,
    );
}

function readRange({
    range,
    functionName,
}: {
    range: TimeRangeType;
    functionName: string;
}): {
    start: TimeOfDayType;
    end: TimeOfDayType;
} {
    const start = parseTimeOfDay(boundText(range.start));
    const end = parseTimeOfDay(boundText(range.end));
    if (start === undefined || end === undefined) {
        throw rangeError({
            functionName,
            argumentName: "schedule.hours",
            requirement: "time ranges",
            value: range,
        });
    }

    return { start, end };
}

function boundText(bound: TimeRangeType["start"]): string {
    if (typeof bound === "string") return bound;

    return `${String(bound.hour).padStart(2, "0")}:${String(bound.minute).padStart(2, "0")}:${String(bound.second).padStart(2, "0")}.${String(bound.millisecond).padStart(3, "0")}`;
}

function timeOnDay({
    dayStart,
    time,
    timeZone,
    functionName,
}: {
    functionName: string;
    dayStart: number;
    time: TimeOfDayType;
    timeZone: string;
}): number {
    const parts = readDateParts({ epochMilliseconds: dayStart, timeZone });
    return instantFromWallTime({
        functionName: functionName,
        parts: {
            year: parts.year,
            month: parts.month,
            day: parts.day,
            hour: time.hour,
            minute: time.minute,
            second: time.second,
            millisecond: time.millisecond,
        },
        timeZone,
        disambiguation: "compatible",
    });
}

/** @param segments - Segments that may touch. */
function mergeSegments(
    segments: readonly OpenSegmentType[],
): OpenSegmentType[] {
    const sorted = [...segments].sort(
        (first, second) => first.start - second.start,
    );
    const merged: OpenSegmentType[] = [];
    for (const segment of sorted) {
        const last = merged[merged.length - 1];
        if (last !== undefined && segment.start <= last.end) {
            last.end = Math.max(last.end, segment.end);
            continue;
        }

        merged.push({ ...segment });
    }

    return merged;
}
