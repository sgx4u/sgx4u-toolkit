import { compareStrings } from "../compare-strings/compare-strings.js";
import type { CompareStringsOptionsType } from "../compare-strings/compare-strings.type.js";

/**
 * Compares two strings with numeric collation.
 *
 * `a2` sorts before `a10`. A non-string returns `undefined`, so this is
 * not a drop-in `Array#sort` comparator. The inputs are not changed.
 *
 * @throws {@link RangeError} When `sensitivity` is unknown.
 * @throws {@link TypeError} When `locale` or `sensitivity` has the wrong type.
 */
export function compareNatural(
    options: CompareStringsOptionsType,
): -1 | 0 | 1 | undefined {
    if (
        typeof options !== "object" ||
        options === null ||
        Array.isArray(options)
    ) {
        return undefined;
    }

    return compareStrings({ ...options, numeric: true });
}
