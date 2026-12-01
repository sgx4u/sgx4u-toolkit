import type { DurationType } from "../types/duration.type.js";
import {
    durationFieldNames,
    isDurationValue,
    readDuration,
} from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import type { AddDurationsArgumentsType } from "./add-durations.type.js";

/**
 * Adds two durations field by field.
 *
 * The result must still share one sign. A sum that mixes signs throws.
 *
 * @returns A new duration with zero fields omitted, or `undefined` when either duration is not usable.
 * @throws {@link RangeError} When the sum mixes signs.
 * @example
 * addDurations({ first: { hours: 1 }, second: { minutes: 30 } }); // { hours: 1, minutes: 30 }
 */
export function addDurations({
    first,
    second,
}: AddDurationsArgumentsType): DurationType | undefined {
    const left = readDuration(first);
    const right = readDuration(second);
    if (left === undefined || right === undefined) return undefined;

    const sum: DurationType = {};
    for (const fieldName of durationFieldNames) {
        const total = (left[fieldName] ?? 0) + (right[fieldName] ?? 0);
        if (total !== 0) {
            sum[fieldName] = total;
        }
    }

    if (!isDurationValue(sum)) {
        throw rangeError({
            functionName: "addDurations",
            argumentName: "first",
            requirement: 'a duration that can be added to "second"',
            value: first,
        });
    }

    return sum;
}
