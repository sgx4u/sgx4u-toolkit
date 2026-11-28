import type { DatePartsInputType } from "../types/time.type.js";
import { isRealGregorianDay } from "../utils/gregorian.util.js";
import {
    completeDateParts,
    instantFromWallTime,
    resolveDisambiguation,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import type { CreateDateArgumentsType } from "./create-date.type.js";

/**
 * Builds the instant for wall-clock fields in a time zone.
 *
 * Omitted fields use their minimum: month `1`, day `1`, and time `0`.
 * The day must exist; this function does not move it into the next month.
 * A skipped or repeated time follows `disambiguation`.
 *
 * @returns A new `Date` at that instant, or `undefined` when the parts are not usable.
 * @throws {@link RangeError} When `timeZone` is unusable, `disambiguation` is not a known mode, or `"reject"` hits a gap or overlap.
 * @example
 * createDate({
 *   year: 2026,
 *   month: 11,
 *   day: 26,
 *   hour: 9,
 *   timeZone: "Asia/Kolkata",
 * })?.toISOString(); // "2026-11-26T03:30:00.000Z"
 */
export function createDate({
    year,
    month,
    day,
    hour,
    minute,
    second,
    millisecond,
    timeZone,
    disambiguation,
}: CreateDateArgumentsType): Date | undefined {
    const completed = readValidatedParts({
        year,
        month,
        day,
        hour,
        minute,
        second,
        millisecond,
    });
    if (completed === undefined) return undefined;

    const zone = resolveTimeZone({ timeZone });
    const resolvedDisambiguation = resolveDisambiguation(disambiguation);

    return new Date(
        instantFromWallTime({
            parts: completed,
            timeZone: zone,
            disambiguation: resolvedDisambiguation,
        }),
    );
}

/** @returns Every field, checked and filled in, or `undefined` when invalid. */
function readValidatedParts(
    parts: DatePartsInputType,
): Required<DatePartsInputType> | undefined {
    if (parts === null || typeof parts !== "object" || Array.isArray(parts)) {
        return undefined;
    }

    if (!Object.hasOwn(parts, "year")) return undefined;
    if (
        typeof parts.year !== "number" ||
        !Number.isFinite(parts.year) ||
        !Number.isInteger(parts.year)
    ) {
        return undefined;
    }

    const year = parts.year;
    if (
        !readIntegerInRange({
            value: parts.month ?? 1,
            minimum: 1,
            maximum: 12,
        }) ||
        !readIntegerInRange({
            value: parts.day ?? 1,
            minimum: 1,
            maximum: 31,
        }) ||
        !readIntegerInRange({
            value: parts.hour ?? 0,
            minimum: 0,
            maximum: 23,
        }) ||
        !readIntegerInRange({
            value: parts.minute ?? 0,
            minimum: 0,
            maximum: 59,
        }) ||
        !readIntegerInRange({
            value: parts.second ?? 0,
            minimum: 0,
            maximum: 59,
        }) ||
        !readIntegerInRange({
            value: parts.millisecond ?? 0,
            minimum: 0,
            maximum: 999,
        })
    ) {
        return undefined;
    }

    const month = parts.month ?? 1;
    const day = parts.day ?? 1;
    const hour = parts.hour ?? 0;
    const minute = parts.minute ?? 0;
    const second = parts.second ?? 0;
    const millisecond = parts.millisecond ?? 0;

    if (!isRealGregorianDay({ year, month, day })) return undefined;

    return completeDateParts({
        year,
        month,
        day,
        hour,
        minute,
        second,
        millisecond,
    });
}

/**
 * @param value - A candidate integer.
 * @param minimum - Smallest allowed value.
 * @param maximum - Largest allowed value.
 */
function readIntegerInRange({
    value,
    minimum,
    maximum,
}: {
    value: unknown;
    minimum: number;
    maximum: number;
}): boolean {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        !Number.isInteger(value)
    ) {
        return false;
    }

    return value >= minimum && value <= maximum;
}
