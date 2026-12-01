import { padToLength, readPadCall } from "../utils/shape.util.js";
import type { PadOptionsType } from "./pad.type.js";

/**
 * Pads `value` out to `maximumLength` units.
 *
 * The default alignment is center. A string that is already long enough is
 * returned unchanged. The input is not changed.
 *
 * @returns The padded string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `maximumLength` is negative or not an integer, `align` is unknown, or `padString` is empty.
 */
export function pad(options: PadOptionsType): string | undefined {
    const resolved = readPadCall({
        options,
        alignFallback: "center",
        functionName: "pad",
    });
    if (resolved === undefined) return undefined;

    return padToLength({
        value: resolved.value,
        maximumLength: resolved.maximumLength,
        padString: resolved.padString,
        align: resolved.align,
        unit: resolved.unit,
        functionName: "pad",
    });
}
