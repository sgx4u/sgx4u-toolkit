import type { DurationType } from "../types/duration.type.js";
import { readDuration, negatedDuration } from "../utils/duration.util.js";

/**
 * Returns a duration with every field's sign flipped.
 *
 * Zero fields stay zero. The input is not changed.
 *
 * @returns A new duration, or `undefined` when `duration` is not usable.
 * @example
 * negateDuration({ hours: 2 }); // { hours: -2 }
 */
export function negateDuration(
    duration: DurationType,
): DurationType | undefined {
    const checked = readDuration(duration);
    if (checked === undefined) return undefined;

    return negatedDuration(checked);
}
