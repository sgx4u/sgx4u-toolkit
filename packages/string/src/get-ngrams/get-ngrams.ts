import { readInteger } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { StringUnitType } from "../types/string-unit.type.js";
import type { GetNgramsOptionsType } from "./get-ngrams.type.js";

/** Settings after defaults and checks have been applied. */
type GetNgramsSettingsType = {
    /** How many units each group contains. At least 1. */
    size: number;
    /** The unit used to split `value`. */
    unit: StringUnitType;
};

/**
 * Returns overlapping groups of units from `value`.
 *
 * `"hello"` with size `2` is `["he", "el", "ll", "lo"]`. A size longer
 * than the text returns an empty array. The input is not changed.
 *
 * @param value - Text to slice. The size is `2`.
 * @throws {@link TypeError} When `size` or `unit` has the wrong type.
 * @throws {@link RangeError} When `size` is below 1 or is not an integer, or `unit` is unknown.
 */
export function getNgrams(value: string): string[];
/**
 * @returns The groups, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `size` is below 1 or is not an integer, or `unit` is unknown.
 * @throws {@link TypeError} When `size` or `unit` has the wrong type.
 */
export function getNgrams(options: GetNgramsOptionsType): string[] | undefined;
/** @returns The groups, or `undefined` when the text is not a string. */
export function getNgrams(valueOrOptions: unknown): string[] | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readNgramOptions,
    });
    if (resolved === undefined) return undefined;

    return buildNgrams({ value: resolved.value, settings: resolved.options });
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns The checked size and unit.
 */
function readNgramOptions(
    record: Record<string, unknown>,
): GetNgramsSettingsType {
    return {
        size: readInteger({
            name: "size",
            value: record.size,
            minimum: 1,
            maximum: undefined,
            fallback: 2,
            functionName: "getNgrams",
        }),
        unit: readUnit({ value: record.unit, functionName: "getNgrams" }),
    };
}

/** @returns A new array of groups. */
function buildNgrams({
    value,
    settings,
}: {
    value: string;
    settings: GetNgramsSettingsType;
}): string[] {
    const units = splitIntoUnits({ value, unit: settings.unit });
    if (settings.size > units.length) return [];

    const groups: string[] = [];
    for (let index = 0; index <= units.length - settings.size; index += 1) {
        groups.push(units.slice(index, index + settings.size).join(""));
    }

    return groups;
}
