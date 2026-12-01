import { readInteger } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { AtStringOptionsType } from "./at-string.type.js";

/**
 * Returns one unit at `index`.
 *
 * A negative index counts from the end. An out-of-range index returns
 * `undefined`, as does a non-string `value`. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `index` is not an integer, or `unit` is not a known unit.
 */
export function atString(options: AtStringOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            index: readInteger({
                name: "index",
                value: record.index,
                minimum: Number.MIN_SAFE_INTEGER,
                maximum: Number.MAX_SAFE_INTEGER,
                functionName: "atString",
            }),
            unit: readUnit({ value: record.unit, functionName: "atString" }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const units = splitIntoUnits({
        value: resolved.record.value,
        unit: resolved.options.unit,
    });
    const index =
        resolved.options.index < 0
            ? units.length + resolved.options.index
            : resolved.options.index;

    return units[index];
}
