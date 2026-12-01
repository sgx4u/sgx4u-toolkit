import { levenshteinDistance } from "../utils/distance.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { StringUnitType } from "../types/string-unit.type.js";
import type { GetLevenshteinDistanceOptionsType } from "./get-levenshtein-distance.type.js";

/**
 * Returns the Levenshtein distance between two strings.
 *
 * An insertion, deletion, or substitution costs 1. Equal strings in the
 * chosen unit have distance 0. A non-string input returns `undefined`.
 * The inputs are not changed.
 *
 * @throws {@link RangeError} When `unit` is not a known unit.
 * @throws {@link TypeError} When `unit` is present and is not a string.
 */
export function getLevenshteinDistance(
    options: GetLevenshteinDistanceOptionsType,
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

    return levenshteinDistance({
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
            functionName: "getLevenshteinDistance",
        }),
    };
}
