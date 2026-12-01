import { readInteger } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { RepeatStringOptionsType } from "./repeat-string.type.js";

/**
 * Repeats `value` `count` times.
 *
 * A count of 0 returns an empty string. The input is not changed.
 *
 * @returns The repeated string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `count` is present and is not a number.
 * @throws {@link RangeError} When `count` is negative or not an integer.
 */
export function repeatString(
    options: RepeatStringOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            count: readInteger({
                name: "count",
                value: record.count,
                minimum: 0,
                maximum: undefined,
                functionName: "repeatString",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return resolved.record.value.repeat(resolved.options.count);
}
