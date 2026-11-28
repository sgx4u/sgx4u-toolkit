import type { DurationType } from "../types/duration.type.js";
import {
    addDurationToInstant,
    durationBetweenInstants,
} from "../utils/arithmetic.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import { durationFieldNames, readDuration } from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import { isTimeUnit } from "../utils/unit.util.js";
import type { NormalizeDurationArgumentsType } from "./normalize-duration.type.js";

const carryInto: Readonly<
    Record<string, { unit: keyof DurationType; size: number }>
> = {
    milliseconds: { unit: "seconds", size: 1_000 },
    seconds: { unit: "minutes", size: 60 },
    minutes: { unit: "hours", size: 60 },
    hours: { unit: "days", size: 24 },
};

const rank: Readonly<Record<string, number>> = {
    year: 0,
    quarter: 1,
    month: 2,
    week: 3,
    day: 4,
    hour: 5,
    minute: 6,
    second: 7,
    millisecond: 8,
};

/**
 * Balances a duration so smaller units do not overflow.
 *
 * Without `relativeTo`, a day is 24 hours and the function does not convert
 * to or from months or years. `90` minutes becomes `1` hour and `30` minutes.
 * With `relativeTo`, the duration is added to that instant and read back, so
 * months and years balance on the calendar in the zone.
 *
 * @returns A new duration. Zero fields are omitted, or `undefined` when `duration` or `relativeTo` is not usable.
 * @throws {@link RangeError} When `largestUnit` is unknown or `timeZone` is invalid.
 * @example
 * normalizeDuration({ duration: { minutes: 90 } }); // { hours: 1, minutes: 30 }
 */
export function normalizeDuration({
    duration,
    largestUnit: largestUnitInput = "day",
    relativeTo,
    timeZone,
}: NormalizeDurationArgumentsType): DurationType | undefined {
    const checked = readDuration(duration);
    if (checked === undefined) return undefined;
    if (!isTimeUnit(largestUnitInput)) {
        throw rangeError({
            argumentName: "largestUnit",
            requirement: "a time unit",
            value: largestUnitInput,
        });
    }

    if (relativeTo !== undefined) {
        const zone = resolveTimeZone({ timeZone });
        const start = readDateInput({ value: relativeTo, timeZone: zone });
        if (start === undefined) return undefined;

        const end = addDurationToInstant({
            epochMilliseconds: start.getTime(),
            duration: checked,
            timeZone: zone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
        return durationBetweenInstants({
            laterEpoch: end,
            earlierEpoch: start.getTime(),
            timeZone: zone,
            largestUnit: largestUnitInput,
            smallestUnit: "millisecond",
        });
    }

    const balanced: Record<string, number> = {};
    for (const fieldName of durationFieldNames) {
        balanced[fieldName] = checked[fieldName] ?? 0;
    }

    const largestRank = rank[largestUnitInput] ?? 4;
    const steps = ["milliseconds", "seconds", "minutes", "hours"] as const;
    for (const fieldName of steps) {
        const carry = carryInto[fieldName];
        if (carry === undefined) {
            continue;
        }

        const targetRank =
            rank[
                carry.unit === "days" ? "day" : carry.unit.replace(/s$/, "")
            ] ?? 0;
        if (targetRank < largestRank) {
            continue;
        }

        const value = balanced[fieldName] ?? 0;
        const whole = Math.trunc(value / carry.size);
        balanced[fieldName] = value - whole * carry.size;
        balanced[carry.unit] = (balanced[carry.unit] ?? 0) + whole;
    }

    const result: DurationType = {};
    for (const fieldName of durationFieldNames) {
        const value = balanced[fieldName] ?? 0;
        if (value !== 0) {
            result[fieldName] = value;
        }
    }

    return result;
}
