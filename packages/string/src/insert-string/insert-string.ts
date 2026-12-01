import { readInteger, readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { clampIndex, readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { InsertStringOptionsType } from "./insert-string.type.js";

/**
 * Inserts `insertion` at `index` in the chosen unit.
 *
 * An index equal to the length appends. Out-of-range indexes are clamped
 * like `slice`. The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `index` is not an integer, or `unit` is not a known unit.
 */
export function insertString(
    options: InsertStringOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            index: readInteger({
                name: "index",
                value: record.index,
                minimum: Number.MIN_SAFE_INTEGER,
                maximum: Number.MAX_SAFE_INTEGER,
                functionName: "insertString",
            }),
            insertion: readRequiredString({
                name: "insertion",
                value: record.insertion,
                functionName: "insertString",
            }),
            unit: readUnit({
                value: record.unit,
                functionName: "insertString",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const units = splitIntoUnits({
        value: resolved.record.value,
        unit: resolved.options.unit,
    });
    const index = clampIndex({
        index: resolved.options.index,
        length: units.length,
    });

    return (
        units.slice(0, index).join("") +
        resolved.options.insertion +
        units.slice(index).join("")
    );
}
