import { hammingDistance } from "../utils/distance.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { StringUnitType } from "../types/string-unit.type.js";
import type { GetHammingDistanceOptionsType } from "./get-hamming-distance.type.js";

/**
 * Returns the Hamming distance between two strings of equal length.
 *
 * Each position whose units differ costs 1. Different lengths return
 * `undefined`, as does a non-string input. Two empty strings have
 * distance 0. The inputs are not changed.
 *
 * @throws {@link RangeError} When `unit` is not a known unit.
 * @throws {@link TypeError} When `unit` is present and is not a string.
 */
export function getHammingDistance(
    options: GetHammingDistanceOptionsType,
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

    return hammingDistance({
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
            functionName: "getHammingDistance",
        }),
    };
}
