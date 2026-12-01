import { readInteger, readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { clampIndex, readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { ReplaceRangeOptionsType } from "./replace-range.type.js";

/**
 * Replaces the units from `start` to `end` with `replacement`.
 *
 * Negative indexes count from the end. `start` after `end`, after that
 * resolution, throws `RangeError`. The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `start` is after `end`, an index is not an integer, or `unit` is not a known unit.
 */
export function replaceRange(
    options: ReplaceRangeOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            start: readInteger({
                name: "start",
                value: record.start,
                minimum: Number.MIN_SAFE_INTEGER,
                maximum: Number.MAX_SAFE_INTEGER,
                functionName: "replaceRange",
            }),
            end: readInteger({
                name: "end",
                value: record.end,
                minimum: Number.MIN_SAFE_INTEGER,
                maximum: Number.MAX_SAFE_INTEGER,
                functionName: "replaceRange",
            }),
            replacement: readRequiredString({
                name: "replacement",
                value: record.replacement,
                functionName: "replaceRange",
            }),
            unit: readUnit({
                value: record.unit,
                functionName: "replaceRange",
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
    const start = clampIndex({
        index: resolved.options.start,
        length: units.length,
    });
    const end = clampIndex({
        index: resolved.options.end,
        length: units.length,
    });
    if (start > end) {
        throw new RangeError(
            `replaceRange: expected "start" not to be after "end", but received start ${start} and end ${end}.`,
        );
    }

    return (
        units.slice(0, start).join("") +
        resolved.options.replacement +
        units.slice(end).join("")
    );
}
