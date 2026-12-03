import { damerauLevenshteinDistance } from "../utils/distance.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { StringUnitType } from "../types/string-unit.type.js";
import type { GetDamerauLevenshteinDistanceOptionsType } from "./get-damerau-levenshtein-distance.type.js";

/**
 * Returns the Damerau-Levenshtein distance between two strings.
 *
 * Insertions, deletions, and substitutions cost 1. Swapping two adjacent
 * units also costs 1, so `"ab"` and `"ba"` have distance 1, and text may
 * still be inserted between the swapped units, so `"ca"` and `"abc"` have
 * distance 2. A non-string input returns `undefined`. The inputs are not
 * changed.
 *
 * @throws {@link RangeError} When `unit` is not a known unit.
 * @throws {@link TypeError} When `unit` is present and is not a string.
 */
export function getDamerauLevenshteinDistance(
    options: GetDamerauLevenshteinDistanceOptionsType,
): number | undefined {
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

    return damerauLevenshteinDistance({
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
            functionName: "getDamerauLevenshteinDistance",
        }),
    };
}
