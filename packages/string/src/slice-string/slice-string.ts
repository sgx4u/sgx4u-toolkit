import { readInteger } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, sliceUnits, splitIntoUnits } from "../utils/units.util.js";
import type { SliceStringOptionsType } from "./slice-string.type.js";

/**
 * Returns a slice of `value` in the chosen unit.
 *
 * Indexes work like `String.prototype.slice`, including negative indexes.
 * The result may be empty. The input is not changed.
 *
 * @returns The slice, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When an index is not an integer or `unit` is unknown.
 */
export function sliceString(
    options: SliceStringOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            start: readInteger({
                name: "start",
                value: record.start,
                minimum: Number.MIN_SAFE_INTEGER,
                maximum: Number.MAX_SAFE_INTEGER,
                fallback: 0,
                functionName: "sliceString",
            }),
            end:
                record.end === undefined
                    ? undefined
                    : readInteger({
                          name: "end",
                          value: record.end,
                          minimum: Number.MIN_SAFE_INTEGER,
                          maximum: Number.MAX_SAFE_INTEGER,
                          functionName: "sliceString",
                      }),
            unit: readUnit({ value: record.unit, functionName: "sliceString" }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return sliceUnits({
        units: splitIntoUnits({
            value: resolved.record.value,
            unit: resolved.options.unit,
        }),
        start: resolved.options.start,
        end: resolved.options.end,
    });
}
