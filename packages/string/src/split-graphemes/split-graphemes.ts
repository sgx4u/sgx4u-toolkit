import { splitIntoUnits } from "../utils/units.util.js";

/**
 * Splits `value` into grapheme clusters.
 *
 * Family emoji, flags, and combining marks stay together. The result is a
 * new array. The input is not changed.
 *
 * @returns The graphemes, or `undefined` when `value` is not a string.
 * @example
 * splitGraphemes("a😀"); // ["a", "😀"]
 */
export function splitGraphemes(value: unknown): string[] | undefined {
    if (typeof value !== "string") return undefined;

    return splitIntoUnits({ value, unit: "grapheme" });
}
