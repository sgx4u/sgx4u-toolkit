import { readStringCall } from "../utils/read-call.util.js";
import { readUnit, splitIntoUnits } from "../utils/units.util.js";
import type { ReverseStringOptionsType } from "./reverse-string.type.js";

/**
 * Reverses `value` in the chosen unit.
 *
 * Graphemes stay intact, so a family emoji stays one cluster. The input is not changed.
 *
 * @returns The reversed string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `unit` is unknown.
 * @throws {@link TypeError} When `unit` is present and is not a string.
 */
export function reverseString(value: string): string | undefined;
/** @param options - `value` and an optional `unit`. */
export function reverseString(
    options: ReverseStringOptionsType,
): string | undefined;
/** @param valueOrOptions - A string, or `value` plus `unit`. */
export function reverseString(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            unit: readUnit({
                value: record.unit,
                functionName: "reverseString",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return splitIntoUnits({
        value: resolved.value,
        unit: resolved.options.unit,
    })
        .reverse()
        .join("");
}
