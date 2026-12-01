import { readInteger } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { DropOptionsType } from "./drop.type.js";

/**
 * Removes `count` units from the start of `value`, measured in `unit`.
 *
 * `count` of 0 returns `value` unchanged. The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `count` is negative or not an integer, or `unit` is not a known unit.
 */
export function drop(options: DropOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            count: readInteger({
                name: "count",
                value: record.count,
                minimum: 0,
                maximum: undefined,
                functionName: "drop",
            }),
            unit: readUnit({ value: record.unit, functionName: "drop" }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const units = splitIntoUnits({
        value: resolved.record.value,
        unit: resolved.options.unit,
    });
    return units.slice(resolved.options.count).join("");
}
