import type { DurationType } from "../types/duration.type.js";
import type { TimeUnitType } from "../types/time.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { durationToMilliseconds } from "../duration-to-milliseconds/duration-to-milliseconds.js";
import { millisecondsToDuration } from "../milliseconds-to-duration/milliseconds-to-duration.js";
import { readDuration } from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import { assertTimeUnit } from "../utils/unit.util.js";
import type { RoundDurationArgumentsType } from "./round-duration.type.js";

const unitMilliseconds: Readonly<Record<string, number>> = {
    week: 7 * MILLISECONDS_PER_DAY,
    day: MILLISECONDS_PER_DAY,
    hour: 3_600_000,
    minute: 60_000,
    second: 1_000,
    millisecond: 1,
};

/**
 * Rounds a duration to a unit.
 *
 * Clock units and weeks use fixed lengths. Months and years use the length
 * of one unit starting at `relativeTo`.
 *
 * @returns A new duration in whole units of `smallestUnit`, or `undefined` when `duration` is not usable.
 * @throws {@link RangeError} When a calendar unit has no `relativeTo`, `mode` is unknown, or `smallestUnit` is unknown.
 * @example
 * roundDuration({ duration: { minutes: 90 }, smallestUnit: "hour" }); // { hours: 2 }
 */
export function roundDuration({
    duration,
    smallestUnit: smallestUnitInput,
    mode = "nearest",
    timeZone,
    relativeTo,
}: RoundDurationArgumentsType): DurationType | undefined {
    const checked = readDuration(duration);
    if (checked === undefined) return undefined;

    const unit = assertTimeUnit({
        value: smallestUnitInput,
        argumentName: "smallestUnit",
    });
    if (mode !== "nearest" && mode !== "down" && mode !== "up") {
        throw rangeError({
            argumentName: "mode",
            requirement: `"nearest", "down", or "up"`,
            value: mode,
        });
    }

    const length = durationToMilliseconds({
        duration: checked,
        ...(timeZone !== undefined ? { timeZone } : {}),
        ...(relativeTo !== undefined ? { relativeTo } : {}),
    });
    if (length === undefined) return undefined;

    const size = lengthOfOneUnit({
        unit,
        roundDurationArguments: {
            ...(timeZone !== undefined ? { timeZone } : {}),
            ...(relativeTo !== undefined ? { relativeTo } : {}),
        },
    });
    const rounded = roundToSize({ value: length, size, mode });
    const count = rounded / size;
    if (count === 0) return {};
    if (unit === "year") return { years: count };
    if (unit === "month") return { months: count };
    if (unit === "quarter") return { months: count * 3 };

    return (
        millisecondsToDuration({
            milliseconds: rounded,
            largestUnit: unit === "week" ? "week" : unit,
            smallestUnit:
                unit === "week" || unit === "day" ? "millisecond" : unit,
        }) ?? {}
    );
}

/**
 * @param unit - The unit being rounded to.
 */
function lengthOfOneUnit({
    unit,
    roundDurationArguments,
}: {
    unit: TimeUnitType;
    roundDurationArguments: Pick<
        RoundDurationArgumentsType,
        "relativeTo" | "timeZone"
    >;
}): number {
    const fixed = unitMilliseconds[unit];
    if (fixed !== undefined) return fixed;
    if (roundDurationArguments.relativeTo === undefined) {
        throw rangeError({
            argumentName: "smallestUnit",
            requirement:
                "a clock unit, or pass `relativeTo` for a calendar unit",
            value: unit,
        });
    }

    const sample: DurationType =
        unit === "year"
            ? { years: 1 }
            : unit === "quarter"
              ? { months: 3 }
              : { months: 1 };
    const unitLength = durationToMilliseconds({
        duration: sample,
        relativeTo: roundDurationArguments.relativeTo,
        ...(roundDurationArguments.timeZone !== undefined
            ? { timeZone: roundDurationArguments.timeZone }
            : {}),
    });
    if (unitLength === undefined) {
        throw rangeError({
            argumentName: "smallestUnit",
            requirement:
                "a clock unit, or pass `relativeTo` for a calendar unit",
            value: unit,
        });
    }

    return Math.abs(unitLength);
}

/**
 * @param value - The signed length.
 * @param size - The positive unit length.
 * @param mode - How a fraction is resolved.
 * @returns The rounded length.
 */
function roundToSize({
    value,
    size,
    mode,
}: {
    value: number;
    size: number;
    mode: "nearest" | "down" | "up";
}): number {
    const sign = value < 0 ? -1 : 1;
    const quotient = Math.abs(value) / size;
    const whole =
        mode === "down"
            ? Math.floor(quotient)
            : mode === "up"
              ? Math.ceil(quotient)
              : Math.round(quotient);

    return sign * whole * size;
}
