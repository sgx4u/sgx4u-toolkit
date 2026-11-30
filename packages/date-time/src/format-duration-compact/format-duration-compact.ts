import { readDuration } from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import { formatCompactText } from "../utils/duration-text.util.js";
import type { FormatDurationCompactArgumentsType } from "./format-duration-compact.type.js";

/**
 * Formats a duration with compact unit symbols such as `1h 30m`.
 *
 * Zero is `0s`.
 *
 * @returns The compact text, or `undefined` when `duration` or `maximumUnitCount` is not usable.
 * @throws {@link RangeError} When `maximumUnitCount` is not a positive integer.
 * @example
 * formatDurationCompact({ duration: { hours: 1, minutes: 30 } }); // "1h 30m"
 */
export function formatDurationCompact({
    duration,
    maximumUnitCount = 2,
    separator = " ",
}: FormatDurationCompactArgumentsType): string | undefined {
    if (
        typeof maximumUnitCount !== "number" ||
        !Number.isInteger(maximumUnitCount)
    ) {
        return undefined;
    }

    if (maximumUnitCount < 1) {
        throw rangeError({
            functionName: "formatDurationCompact",
            argumentName: "maximumUnitCount",
            requirement: "a positive integer",
            value: maximumUnitCount,
        });
    }

    const value =
        typeof duration === "number"
            ? Number.isFinite(duration)
                ? duration
                : undefined
            : readDuration(duration);
    if (value === undefined) return undefined;

    return formatCompactText({ duration: value, maximumUnitCount, separator });
}
