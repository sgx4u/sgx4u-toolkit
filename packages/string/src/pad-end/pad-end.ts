import { padToLength, readPadCall } from "../utils/shape.util.js";
import type { PadEndOptionsType } from "./pad-end.type.js";

/**
 * Pads `value` on the right until it reaches `maximumLength` units.
 *
 * A string that is already long enough is returned unchanged. The input is not changed.
 *
 * @returns The padded string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `maximumLength` is negative or not an integer.
 */
export function padEnd(options: PadEndOptionsType): string | undefined {
    const resolved = readPadCall({
        options,
        alignFallback: undefined,
        functionName: "padEnd",
    });
    if (resolved === undefined) return undefined;

    return padToLength({
        value: resolved.value,
        maximumLength: resolved.maximumLength,
        padString: resolved.padString,
        align: "end",
        unit: resolved.unit,
        functionName: "padEnd",
    });
}
