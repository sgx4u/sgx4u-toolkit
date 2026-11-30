import { isDateValue } from "./date-value.util.js";
import { parseStrictDateString } from "./date-string.util.js";
import { rangeError, typeError } from "./error.util.js";
import { UTCEpochMilliseconds } from "./gregorian.util.js";
import { instantFromWallTime, resolveTimeZone } from "./time-zone.util.js";

const maximumTimeValue = 8_640_000_000_000_000;

/**
 * A new `Date` for a `DateInputType`.
 *
 * A date-only string is midnight in `timeZone`. A date-time string keeps
 * the offset written in the text. The input date is not mutated, and the
 * result is always a different object.
 *
 * @param argumentName - The parameter name used in an error.
 * @param timeZone - Zone for a date-only string. Omit it to use the system zone.
 * @throws {@link TypeError} When `value` is not a `Date`, number, or string.
 * @throws {@link RangeError} When `value` is not a real date, or the zone is not usable.
 */
export function resolveDateInput({
    functionName,
    value,
    argumentName,
    timeZone,
}: {
    value: unknown;
    argumentName: string;
    timeZone?: string | undefined;
    functionName: string;
}): Date {
    if (isDateValue(value)) {
        const timeValue = readTimeValue(value);
        if (!Number.isFinite(timeValue)) {
            throw rangeError({
                functionName,

                argumentName,
                requirement: "a valid date",
                value,
            });
        }

        return dateFromTimeValue({ timeValue, argumentName, functionName });
    }

    if (typeof value === "number") {
        if (!Number.isFinite(value)) {
            throw rangeError({
                functionName,

                argumentName,
                requirement: "a valid date",
                value,
            });
        }

        return dateFromTimeValue({
            timeValue: value,
            argumentName,
            functionName,
        });
    }

    if (typeof value === "string") {
        return dateFromStrictString({
            value,
            argumentName,
            timeZone,
            functionName,
        });
    }

    throw typeError({
        functionName,

        argumentName,
        requirement: "a Date, a millisecond timestamp, or a date string",
        value,
    });
}

/** @returns The current instant, read from `Date.now()` on each call. */
export function resolveNow(): Date {
    return new Date(Date.now());
}

/**
 * A new `Date` for a `DateInputType`, or `undefined` when the value is not a real date.
 *
 * A date-only string is midnight in `timeZone`. An unusable time zone still
 * throws, because a bad zone is a caller mistake rather than bad data.
 *
 * @param timeZone - Zone for a date-only string. Omit it to use the system zone.
 * @throws {@link RangeError} When `timeZone` is not a usable zone.
 * @throws {@link TypeError} When `timeZone` is not a string.
 */
export function readDateInput({
    functionName,
    value,
    timeZone,
}: {
    value: unknown;
    timeZone?: string | undefined;
    functionName: string;
}): Date | undefined {
    if (isDateValue(value)) return storedDate(readTimeValue(value));
    if (typeof value === "number") return storedDate(value);
    if (typeof value === "string") {
        return dateFromStrictStringOrUndefined({
            value,
            timeZone,
            functionName,
        });
    }

    return undefined;
}

/**
 * Whether `value` is a real date, without throwing.
 *
 * A `Date` from another realm counts when its time value is finite. A
 * string counts when `parseStrictDateString` accepts it, including an
 * offset written without a colon.
 */
export function isRealDate(value: unknown): boolean {
    try {
        if (isDateValue(value)) return Number.isFinite(value.getTime());
    } catch {
        return false;
    }

    if (typeof value === "number") {
        return (
            Number.isFinite(value) && Number.isFinite(new Date(value).getTime())
        );
    }

    if (typeof value === "string") {
        return parseStrictDateString(value) !== undefined;
    }

    return false;
}

/** @returns Its time value, or `NaN` when `getTime` throws. */
function readTimeValue(date: Date): number {
    try {
        return date.getTime();
    } catch {
        return Number.NaN;
    }
}

/**
 * @param argumentName - The parameter name used when the instant cannot be stored.
 * @throws {@link RangeError} When `timeValue` is not a finite instant `Date` can store.
 */
/** @returns A new `Date`, or `undefined` when the instant cannot be stored. */
function storedDate(timeValue: number): Date | undefined {
    if (!Number.isFinite(timeValue) || Math.abs(timeValue) > maximumTimeValue) {
        return undefined;
    }

    return new Date(timeValue);
}

/**
 * @returns The instant the string names, or `undefined` when it is not a real date.
 * @throws {@link RangeError} When `timeZone` is not usable.
 */
function dateFromStrictStringOrUndefined({
    value,
    timeZone,
    functionName,
}: {
    value: string;
    timeZone: string | undefined;
    functionName: string;
}): Date | undefined {
    const parsed = parseStrictDateString(value);
    if (parsed === undefined) return undefined;
    if (parsed.offsetMinutes !== undefined) {
        const epochMilliseconds = UTCEpochMilliseconds({
            year: parsed.year,
            monthIndex: parsed.month - 1,
            day: parsed.day,
            hour: parsed.hour,
            minute: parsed.minute,
            second: parsed.second,
            millisecond: parsed.millisecond,
        });

        return storedDate(epochMilliseconds - parsed.offsetMinutes * 60_000);
    }

    const zone = resolveTimeZone({ functionName, timeZone });
    return new Date(
        instantFromWallTime({
            functionName: functionName,
            parts: {
                year: parsed.year,
                month: parsed.month,
                day: parsed.day,
                hour: 0,
                minute: 0,
                second: 0,
                millisecond: 0,
            },
            timeZone: zone,
            disambiguation: "compatible",
        }),
    );
}

function dateFromTimeValue({
    timeValue,
    argumentName,
    functionName,
}: {
    timeValue: number;
    argumentName: string;
    functionName: string;
}): Date {
    if (!Number.isFinite(timeValue) || Math.abs(timeValue) > maximumTimeValue) {
        throw rangeError({
            functionName,

            argumentName,
            requirement: "a valid date",
            value: timeValue,
        });
    }

    return new Date(timeValue);
}

/**
 * @param argumentName - The parameter name used when the text is not a real date.
 * @throws {@link RangeError} When the text is not a real date.
 */
function dateFromStrictString({
    value,
    argumentName,
    timeZone,
    functionName,
}: {
    value: string;
    argumentName: string;
    timeZone: string | undefined;
    functionName: string;
}): Date {
    const parsed = parseStrictDateString(value);
    if (parsed === undefined) {
        throw rangeError({
            functionName,

            argumentName,
            requirement: "a valid date",
            value,
        });
    }

    if (parsed.offsetMinutes !== undefined) {
        const UTCEpoch = UTCEpochMilliseconds({
            year: parsed.year,
            monthIndex: parsed.month - 1,
            day: parsed.day,
            hour: parsed.hour,
            minute: parsed.minute,
            second: parsed.second,
            millisecond: parsed.millisecond,
        });

        return dateFromTimeValue({
            timeValue: UTCEpoch - parsed.offsetMinutes * 60_000,
            argumentName,
            functionName,
        });
    }

    const zone = resolveTimeZone({ functionName, timeZone });
    return new Date(
        instantFromWallTime({
            functionName: functionName,
            parts: {
                year: parsed.year,
                month: parsed.month,
                day: parsed.day,
                hour: 0,
                minute: 0,
                second: 0,
                millisecond: 0,
            },
            timeZone: zone,
            disambiguation: "compatible",
        }),
    );
}
