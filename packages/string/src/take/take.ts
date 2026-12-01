import { readInteger } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { TakeOptionsType } from "./take.type.js";

/**
 * Returns the first `count` units of `value`, measured in `unit`.
 *
 * `count` of 0 returns an empty string. The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `count` is negative or not an integer, or `unit` is not a known unit.
 */
export function take(options: TakeOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            count: readInteger({
                name: "count",
                value: record.count,
                minimum: 0,
                maximum: undefined,
                functionName: "take",
            }),
            unit: readUnit({ value: record.unit, functionName: "take" }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const units = splitIntoUnits({
        value: resolved.record.value,
        unit: resolved.options.unit,
    });
    const count = resolved.options.count;

    return units.slice(0, Math.max(0, count)).join("");
}
