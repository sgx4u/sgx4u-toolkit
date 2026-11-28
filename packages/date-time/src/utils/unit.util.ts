import type { TimeUnitType } from "../types/time.type.js";
import { CALENDAR_UNITS, TIME_UNITS } from "../constants/time.constant.js";
import { rangeError, typeError } from "./error.util.js";

/**
 * @param argumentName - The parameter name used in the error.
 * @throws {@link TypeError} When `value` is not a string.
 * @throws {@link RangeError} When `value` is not a known unit.
 */
export function assertTimeUnit({
    value,
    argumentName = "unit",
}: {
    value: unknown;
    argumentName?: string | undefined;
}): TimeUnitType {
    if (typeof value !== "string") {
        throw typeError({ argumentName, requirement: "a time unit", value });
    }

    if (!isTimeUnit(value)) {
        throw rangeError({ argumentName, requirement: "a time unit", value });
    }

    return value;
}

/**
 * @param value - The caller's unit, which may also be `"decade"`.
 * @param argumentName - The parameter name used in the error.
 * @throws {@link TypeError} When `value` is not a string.
 * @throws {@link RangeError} When `value` is not a known boundary unit.
 */
export function assertBoundaryUnit({
    value,
    argumentName = "unit",
}: {
    value: unknown;
    argumentName?: string | undefined;
}): TimeUnitType | "decade" {
    if (value === "decade") return "decade";

    return assertTimeUnit({ value, argumentName });
}

/** @returns `true` when `value` is a {@link TimeUnitType}. */
export function isTimeUnit(value: string): value is TimeUnitType {
    return (TIME_UNITS as readonly string[]).includes(value);
}

export function isCalendarUnit(
    unit: TimeUnitType,
): unit is "year" | "quarter" | "month" | "week" | "day" {
    return (CALENDAR_UNITS as readonly string[]).includes(unit);
}
