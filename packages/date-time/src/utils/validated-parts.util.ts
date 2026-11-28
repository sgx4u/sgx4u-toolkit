import type { DatePartsInputType } from "../types/time.type.js";
import { isRealGregorianDay } from "./gregorian.util.js";
import { completeDateParts } from "./time-zone.util.js";

/** @returns Every field, checked and filled in, or `undefined` when invalid. */
export function readValidatedParts(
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
