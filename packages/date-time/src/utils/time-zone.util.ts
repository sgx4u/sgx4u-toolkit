import type { DisambiguationType } from "../types/options.type.js";
import type {
    DatePartsType,
    DatePartsInputType,
    WeekdayType,
} from "../types/time.type.js";
import { rangeError, typeError } from "./error.util.js";
import {
    addGregorianDays,
    ISOWeekdayNumber,
    readUTCParts,
    UTCEpochMilliseconds,
    type GregorianPartsType,
} from "./gregorian.util.js";

/**
 * One formatter per time zone, created on first use.
 *
 * Building a `DateTimeFormat` costs far more than reading one, and a call
 * resolves the same zone many times. The map stays empty until a function
 * asks for a zone.
 */
const dateTimeFormatCache = new Map<string, Intl.DateTimeFormat>();

/**
 * `+05:30`, `+0530`, and `+05`. Hours are two digits so `+5` does not match.
 */
const fixedOffsetExpression =
    /^(?<sign>[+-])(?<hours>\d{2})(?::(?<colonMinutes>\d{2})|(?<basicMinutes>\d{2}))?$/;

const millisecondsPerHour = 3_600_000;
const millisecondsPerMinute = 60_000;

/**
 * Hours around a wall time whose offsets are worth reading.
 *
 * A daylight-saving gap or overlap sits within a couple of hours. The wider
 * probes catch a zone that moves by many hours at once.
 */
const probeHourOffsets: readonly number[] = [
    0, 1, -1, 2, -2, 3, -3, 6, -6, 12, -12, 24, -24,
];

/**
 * The zone a function should use.
 *
 * An omitted zone is the system zone, read on this call. A provided zone
 * must be an IANA name or a fixed offset.
 *
 * @param timeZone - The caller's option, or `undefined` for the system zone.
 * @param argumentName - The parameter name used when the zone is rejected.
 * @throws {@link TypeError} When `timeZone` is present and not a string.
 * @throws {@link RangeError} When `timeZone` is not a known zone or offset.
 */
export function resolveTimeZone({
    functionName,
    timeZone,
    argumentName = "timeZone",
}: {
    timeZone: string | undefined;
    argumentName?: string | undefined;
    functionName: string;
}): string {
    if (timeZone === undefined) return readSystemTimeZone();

    return assertTimeZoneName({ functionName, timeZone, argumentName });
}

/**
 * Wall-clock fields of an instant in a zone.
 *
 * @param timeZone - An IANA name or a fixed offset, already checked.
 */
export function readDateParts({
    epochMilliseconds,
    timeZone,
}: {
    epochMilliseconds: number;
    timeZone: string;
}): DatePartsType {
    const wallClock = readWallClock({ epochMilliseconds, timeZone });
    return {
        year: wallClock.year,
        month: wallClock.month,
        day: wallClock.day,
        hour: wallClock.hour,
        minute: wallClock.minute,
        second: wallClock.second,
        millisecond: wallClock.millisecond,
        weekday: ISOWeekdayNumber({
            year: wallClock.year,
            month: wallClock.month,
            day: wallClock.day,
        }),
        offsetMinutes:
            offsetMillisecondsAt({ epochMilliseconds, timeZone }) /
            millisecondsPerMinute,
    };
}

/**
 * The instant for a wall-clock time in a zone.
 *
 * A fixed offset has one instant. An IANA zone can skip a time or repeat
 * it; `disambiguation` chooses which instant, or rejects both.
 *
 * @param parts - Complete wall-clock fields. The day must exist.
 * @param timeZone - An IANA name or a fixed offset, already checked.
 * @throws {@link RangeError} When `disambiguation` is `"reject"` and the time is skipped or repeated.
 */
export function instantFromWallTime({
    parts,
    timeZone,
    disambiguation,
    functionName,
}: {
    functionName: string;
    parts: Required<DatePartsInputType>;
    timeZone: string;
    disambiguation: DisambiguationType;
}): number {
    const fixedOffsetMinutes = parseFixedOffsetMinutes(timeZone);
    const complete = parts as Record<keyof DatePartsInputType, number>;
    const desiredEpochMilliseconds = UTCEpochMilliseconds({
        year: complete.year,
        monthIndex: complete.month - 1,
        day: complete.day,
        hour: complete.hour,
        minute: complete.minute,
        second: complete.second,
        millisecond: complete.millisecond,
    });
    if (fixedOffsetMinutes !== undefined) {
        return (
            desiredEpochMilliseconds -
            fixedOffsetMinutes * millisecondsPerMinute
        );
    }

    const offsetAtDesired = offsetMillisecondsAt({
        epochMilliseconds: desiredEpochMilliseconds,
        timeZone,
    });
    const firstInstant = desiredEpochMilliseconds - offsetAtDesired;
    if (wallClockMatches({ instant: firstInstant, parts, timeZone })) {
        const matches = [firstInstant];
        for (const hourOffset of [2, -2]) {
            const otherOffset = offsetMillisecondsAt({
                epochMilliseconds:
                    firstInstant + hourOffset * millisecondsPerHour,
                timeZone,
            });
            if (otherOffset === offsetAtDesired) {
                continue;
            }

            const otherInstant = desiredEpochMilliseconds - otherOffset;
            if (
                otherInstant !== firstInstant &&
                wallClockMatches({ instant: otherInstant, parts, timeZone })
            ) {
                matches.push(otherInstant);
            }
        }

        return chooseInstant({
            functionName: functionName,
            matches,
            candidates: matches,
            disambiguation,
            timeZone,
            parts,
        });
    }

    const offsets = nearbyOffsets({
        epochMilliseconds: desiredEpochMilliseconds,
        timeZone,
    });
    const matches: number[] = [];
    const candidates: number[] = [];
    for (const offset of offsets) {
        const instant = desiredEpochMilliseconds - offset;
        candidates.push(instant);
        if (wallClockMatches({ instant, parts, timeZone })) {
            matches.push(instant);
        }
    }

    return chooseInstant({
        functionName: functionName,
        matches,
        candidates,
        disambiguation,
        timeZone,
        parts,
    });
}

/**
 * @returns `"compatible"` when `value` is omitted.
 * @throws {@link TypeError} When `value` is not a string.
 * @throws {@link RangeError} When `value` is not one of the four modes.
 */
export function resolveDisambiguation({
    value,
    functionName,
    parameterPath = "disambiguation",
}: {
    value: DisambiguationType | undefined;
    functionName: string;
    parameterPath?: string | undefined;
}): DisambiguationType {
    if (value === undefined) return "compatible";
    if (typeof value !== "string") {
        throw typeError({
            functionName,

            argumentName: parameterPath,
            requirement: `"compatible", "earlier", "later", or "reject"`,
            value,
        });
    }

    if (
        value !== "compatible" &&
        value !== "earlier" &&
        value !== "later" &&
        value !== "reject"
    ) {
        throw rangeError({
            functionName,

            argumentName: parameterPath,
            requirement: `"compatible", "earlier", "later", or "reject"`,
            value,
        });
    }

    return value;
}

/**
 * Guards a weekday number used as a week start.
 *
 * @returns `1` when the option is omitted.
 * @throws {@link TypeError} When the value is not a number.
 * @throws {@link RangeError} When the value is not an ISO weekday.
 */
export function resolveWeekStartsOn({
    weekStartsOn,
    functionName,
    parameterPath = "weekStartsOn",
}: {
    weekStartsOn: WeekdayType | undefined;
    functionName: string;
    parameterPath?: string | undefined;
}): WeekdayType {
    if (weekStartsOn === undefined) return 1;
    if (typeof weekStartsOn !== "number") {
        throw typeError({
            functionName,

            argumentName: parameterPath,
            requirement: "an ISO weekday from 1 to 7",
            value: weekStartsOn,
        });
    }

    if (
        !Number.isInteger(weekStartsOn) ||
        weekStartsOn < 1 ||
        weekStartsOn > 7
    ) {
        throw rangeError({
            functionName,

            argumentName: parameterPath,
            requirement: "an ISO weekday from 1 to 7",
            value: weekStartsOn,
        });
    }

    return weekStartsOn;
}

/** The system's IANA time zone, read on this call. */
export function readSystemTimeZone(): string {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * @param argumentName - The parameter name used in the error.
 * @returns The same string when it is a usable zone.
 * @throws {@link TypeError} When `timeZone` is not a string.
 * @throws {@link RangeError} When `timeZone` is not a known zone or offset.
 */
export function assertTimeZoneName({
    functionName,
    timeZone,
    argumentName = "timeZone",
}: {
    timeZone: unknown;
    argumentName?: string | undefined;
    functionName: string;
}): string {
    if (typeof timeZone !== "string") {
        throw typeError({
            functionName,

            argumentName,
            requirement: "an IANA time zone or ±HH:mm offset",
            value: timeZone,
        });
    }

    if (!isAcceptedTimeZone(timeZone)) {
        throw rangeError({
            functionName,

            argumentName,
            requirement: "an IANA time zone or ±HH:mm offset",
            value: timeZone,
        });
    }

    return timeZone;
}

function wallClockMatches({
    instant,
    parts,
    timeZone,
}: {
    instant: number;
    parts: Required<DatePartsInputType>;
    timeZone: string;
}): boolean {
    const wallClock = readWallClock({ epochMilliseconds: instant, timeZone });
    return (
        wallClock.year === parts.year &&
        wallClock.month === parts.month &&
        wallClock.day === parts.day &&
        wallClock.hour === parts.hour &&
        wallClock.minute === parts.minute &&
        wallClock.second === parts.second &&
        wallClock.millisecond === parts.millisecond
    );
}

/**
 * @param candidates - Instants computed from the nearby offsets, used for a gap.
 * @param disambiguation - How to choose when there are zero or several matches.
 * @param timeZone - The zone, named in the error.
 * @param parts - The requested wall time, named in the error.
 * @throws {@link RangeError} When `disambiguation` is `"reject"` and the time is skipped or repeated.
 */
function chooseInstant({
    matches,
    candidates,
    disambiguation,
    timeZone,
    parts,
    functionName,
}: {
    functionName: string;
    matches: readonly number[];
    candidates: readonly number[];
    disambiguation: DisambiguationType;
    timeZone: string;
    parts: Required<DatePartsInputType>;
}): number {
    const orderedMatches = sortedInstants(matches);
    const onlyMatch = orderedMatches[0];
    if (orderedMatches.length === 1 && onlyMatch !== undefined) {
        return onlyMatch;
    }

    if (orderedMatches.length > 1) {
        if (disambiguation === "reject") {
            throw ambiguousTimeError({
                functionName: functionName,
                timeZone,
                parts,
                status: "repeated",
            });
        }

        return (
            disambiguation === "later"
                ? orderedMatches[orderedMatches.length - 1]
                : onlyMatch
        ) as number;
    }

    const orderedCandidates = sortedInstants(candidates);
    const earlier = orderedCandidates[0];
    const later = orderedCandidates[orderedCandidates.length - 1];
    if (earlier === undefined || later === undefined || earlier === later) {
        throw ambiguousTimeError({
            functionName: functionName,
            timeZone,
            parts,
            status: "skipped",
        });
    }

    if (disambiguation === "reject") {
        throw ambiguousTimeError({
            functionName: functionName,
            timeZone,
            parts,
            status: "skipped",
        });
    }

    if (disambiguation === "earlier") return earlier;

    return later;
}

/** @param timeZone - An IANA name. */
function nearbyOffsets({
    epochMilliseconds,
    timeZone,
}: {
    epochMilliseconds: number;
    timeZone: string;
}): number[] {
    const offsets: number[] = [];
    const seen = new Set<number>();
    for (const hourOffset of probeHourOffsets) {
        const offset = offsetMillisecondsAt({
            epochMilliseconds:
                epochMilliseconds + hourOffset * millisecondsPerHour,
            timeZone,
        });
        if (!seen.has(offset)) {
            seen.add(offset);
            offsets.push(offset);
        }
    }

    return offsets;
}

/**
 * @param timeZone - An IANA name or a fixed offset.
 * @returns The zone's offset from UTC in milliseconds. A fraction of a minute is kept.
 */
function offsetMillisecondsAt({
    epochMilliseconds,
    timeZone,
}: {
    epochMilliseconds: number;
    timeZone: string;
}): number {
    const fixedOffsetMinutes = parseFixedOffsetMinutes(timeZone);
    if (fixedOffsetMinutes !== undefined) {
        return fixedOffsetMinutes * millisecondsPerMinute;
    }

    const wallClock = readWallClock({ epochMilliseconds, timeZone });
    const wallAsUTC = UTCEpochMilliseconds({
        year: wallClock.year,
        monthIndex: wallClock.month - 1,
        day: wallClock.day,
        hour: wallClock.hour,
        minute: wallClock.minute,
        second: wallClock.second,
        millisecond: wallClock.millisecond,
    });

    return wallAsUTC - epochMilliseconds;
}

/** @param timeZone - An IANA name or a fixed offset. */
function readWallClock({
    epochMilliseconds,
    timeZone,
}: {
    epochMilliseconds: number;
    timeZone: string;
}): GregorianPartsType {
    const fixedOffsetMinutes = parseFixedOffsetMinutes(timeZone);
    if (fixedOffsetMinutes !== undefined) {
        return readUTCParts(
            epochMilliseconds + fixedOffsetMinutes * millisecondsPerMinute,
        );
    }

    return readIntlWallClock({ epochMilliseconds, timeZone });
}

/**
 * Whether `timeZone` is an IANA name or a fixed offset the runtime accepts.
 *
 * Fixed offsets are checked from their text. Every other string is offered
 * to `Intl`, which is what decides the IANA names on this runtime.
 */
export function isAcceptedTimeZone(timeZone: unknown): boolean {
    if (typeof timeZone !== "string" || timeZone.length === 0) return false;
    if (parseFixedOffsetMinutes(timeZone) !== undefined) return true;

    try {
        formatterFor(timeZone);
        return true;
    } catch {
        return false;
    }
}

/**
 * Offset of a fixed-offset string, in minutes.
 *
 * @returns The offset, or `undefined` when the text is not that shape or is out of range.
 */
export function parseFixedOffsetMinutes(timeZone: string): number | undefined {
    const groups = fixedOffsetExpression.exec(timeZone)?.groups;
    if (groups === undefined) return undefined;

    const hours = Number(groups.hours);
    const minuteText = groups.colonMinutes ?? groups.basicMinutes;
    const minutes = minuteText === undefined ? 0 : Number(minuteText);
    if (hours > 23 || minutes > 59) return undefined;

    const magnitude = hours * 60 + minutes;
    return groups.sign === "-" ? -magnitude : magnitude;
}

/**
 * @param timeZone - An IANA name `Intl` accepts.
 * @returns Wall-clock fields. A year shown with era `BC` is converted to the astronomical year.
 */
function readIntlWallClock({
    epochMilliseconds,
    timeZone,
}: {
    epochMilliseconds: number;
    timeZone: string;
}): GregorianPartsType {
    const partValues = new Map<string, string>();
    for (const part of formatterFor(timeZone).formatToParts(
        epochMilliseconds,
    )) {
        if (part.type !== "literal") {
            partValues.set(part.type, part.value);
        }
    }

    let year = Number(partValues.get("year"));
    const era = partValues.get("era");
    if (era === "BC" || era === "BCE") {
        year = 1 - year;
    }

    let month = Number(partValues.get("month"));
    let day = Number(partValues.get("day"));
    let hour = Number(partValues.get("hour"));
    if (hour === 24) {
        hour = 0;
        const nextDay = addGregorianDays({ year, month, day, dayCount: 1 });
        year = nextDay.year;
        month = nextDay.month;
        day = nextDay.day;
    }

    return {
        year,
        month,
        day,
        hour,
        minute: Number(partValues.get("minute")),
        second: Number(partValues.get("second")),
        millisecond: Number(partValues.get("fractionalSecond")),
    };
}

/**
 * @param values - Distinct instants.
 * @returns The same instants, oldest first.
 */
function sortedInstants(values: readonly number[]): number[] {
    return [...values].sort((first, second) => first - second);
}

/** @param parts - The wall time that could not be used as written. */
function ambiguousTimeError({
    timeZone,
    parts,
    status,
    functionName,
}: {
    functionName: string;
    timeZone: string;
    parts: Required<DatePartsInputType>;
    status: "skipped" | "repeated";
}): RangeError {
    const wallTime = `${String(parts.year)}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")} ${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`;
    return new RangeError(
        `${functionName}: expected "parts" not to be a ${status} time in ${JSON.stringify(timeZone)}, but received ${wallTime}.`,
    );
}

/**
 * @param timeZone - An IANA name.
 * @throws {@link RangeError} When `Intl` rejects the zone.
 */
function formatterFor(timeZone: string): Intl.DateTimeFormat {
    const cached = dateTimeFormatCache.get(timeZone);
    if (cached !== undefined) return cached;

    try {
        const formatter = new Intl.DateTimeFormat("en-US", {
            timeZone,
            hourCycle: "h23",
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "numeric",
            minute: "numeric",
            second: "numeric",
            fractionalSecondDigits: 3,
            era: "short",
        });
        dateTimeFormatCache.set(timeZone, formatter);

        return formatter;
    } catch {
        throw rangeError({
            functionName: "resolveTimeZone",
            argumentName: "timeZone",
            requirement: "an IANA time zone or ±HH:mm offset",
            value: timeZone,
        });
    }
}
