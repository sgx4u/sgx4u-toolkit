import { readDuration } from "../utils/duration.util.js";
import { formatClockText } from "../utils/duration-text.util.js";
import type { FormatDurationAsClockArgumentsType } from "./format-duration-as-clock.type.js";

/**
 * Formats a duration as `H:mm:ss` for a timer.
 *
 * Hours are padded to two digits. Hours beyond 99 print in full. A
 * negative duration has a leading `-`.
 *
 * @returns The clock text, or `undefined` when `duration` is not usable.
 * @example
 * formatDurationAsClock({ duration: { hours: 1, minutes: 2, seconds: 3 } }); // "01:02:03"
 */
export function formatDurationAsClock({
    duration,
    alwaysShowHours = true,
    showMilliseconds = false,
}: FormatDurationAsClockArgumentsType): string | undefined {
    const value =
        typeof duration === "number"
            ? Number.isFinite(duration)
                ? duration
                : undefined
            : readDuration(duration);
    if (value === undefined) return undefined;

    return formatClockText({
        duration: value,
        alwaysShowHours,
        showMilliseconds,
    });
}
