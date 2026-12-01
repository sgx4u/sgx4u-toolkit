import { padToLength, readPadCall } from "../utils/shape.util.js";
import type { PadStartOptionsType } from "./pad-start.type.js";

/**
 * Pads `value` on the left until it reaches `maximumLength` units.
 *
 * A string that is already long enough is returned unchanged. The input is not changed.
 *
 * @returns The padded string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `maximumLength` is negative or not an integer.
 */
export function padStart(options: PadStartOptionsType): string | undefined {
    const resolved = readPadCall({
        options,
        alignFallback: undefined,
        functionName: "padStart",
    });
    if (resolved === undefined) return undefined;

    return padToLength({
        value: resolved.value,
        maximumLength: resolved.maximumLength,
        padString: resolved.padString,
        align: "start",
        unit: resolved.unit,
        functionName: "padStart",
    });
}
