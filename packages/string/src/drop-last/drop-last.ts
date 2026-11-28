import { readInteger } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { DropLastOptionsType } from "./drop-last.type.js";

/**
 * Returns part of `value` measured in `unit`.
 *
 * `count` of 0 returns an empty string. The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `count` is negative or not an integer.
 */
export function dropLast(options: DropLastOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            count: readInteger({
                name: "count",
                value: record.count,
                minimum: 0,
                maximum: undefined,
            }),
            unit: readUnit({ value: record.unit }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    if (resolved.options.count === 0) return "";

    const units = splitIntoUnits({
        value: resolved.record.value,
        unit: resolved.options.unit,
    });
    return units
        .slice(0, Math.max(0, units.length - resolved.options.count))
        .join("");
}
