import { longestCommonSubsequence } from "../utils/distance.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { StringUnitType } from "../types/string-unit.type.js";
import type { GetLongestCommonSubsequenceOptionsType } from "./get-longest-common-subsequence.type.js";

/**
 * Returns the longest common subsequence of two strings.
 *
 * The match does not have to be contiguous. When several subsequences
 * share the winning length, the one that appears first in `first` is
 * kept. Two empty strings return `""`. A non-string input returns
 * `undefined`. The inputs are not changed.
 *
 * @throws {@link RangeError} When `unit` is not a known unit.
 * @throws {@link TypeError} When `unit` is present and is not a string.
 */
export function getLongestCommonSubsequence(
    options: GetLongestCommonSubsequenceOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: readDistanceOptions,
    });
    if (resolved === undefined) return undefined;

    const first = resolved.record.first;
    const second = resolved.record.second;
    if (typeof first !== "string" || typeof second !== "string") {
        return undefined;
    }

    return longestCommonSubsequence({
        left: splitIntoUnits({ value: first, unit: resolved.options.unit }),
        right: splitIntoUnits({ value: second, unit: resolved.options.unit }),
    });
}

/** @returns The checked unit. */
function readDistanceOptions(record: Record<string, unknown>): {
    unit: StringUnitType;
} {
    return {
        unit: readUnit({
            value: record.unit,
            functionName: "getLongestCommonSubsequence",
        }),
    };
}
