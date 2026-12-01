import { readEnum, readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { GetSubstringBetweenOptionsType } from "./get-substring-between.type.js";

/**
 * Returns the text between the first `start` and the next `end`.
 *
 * `missing` chooses `""` or the whole string when either marker is absent.
 * The input is not changed.
 *
 * @returns The piece, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `start` or `end` is not a string.
 * @throws {@link RangeError} When `missing` is not `"empty"` or `"whole"`.
 */
export function getSubstringBetween(
    options: GetSubstringBetweenOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            start: readRequiredString({
                name: "start",
                value: record.start,
                functionName: "getSubstringBetween",
            }),
            end: readRequiredString({
                name: "end",
                value: record.end,
                functionName: "getSubstringBetween",
            }),
            missing: readEnum({
                name: "missing",
                value: record.missing,
                allowed: ["empty", "whole"] as const,
                fallback: "empty",
                functionName: "getSubstringBetween",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const startIndex = value.indexOf(resolved.options.start);
    if (startIndex === -1) {
        return resolved.options.missing === "whole" ? value : "";
    }

    const from = startIndex + resolved.options.start.length;
    const endIndex = value.indexOf(resolved.options.end, from);
    if (endIndex === -1) {
        return resolved.options.missing === "whole" ? value : "";
    }

    return value.slice(from, endIndex);
}
