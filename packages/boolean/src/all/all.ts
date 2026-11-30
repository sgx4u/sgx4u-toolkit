import { countBooleanValues } from "../utils/count-boolean-values.util.js";

/**
 * Reports whether every entry is `true`, and an empty list is `true`.
 *
 * An empty list is `true`, matching `Array#every`. A non-boolean entry
 * returns `undefined` instead of coercing. The array is left unchanged.
 *
 * @throws {@link TypeError} When `values` is not an array.
 * @example
 * all([true, true]); // true
 */
export function all(values: readonly unknown[]): boolean | undefined {
    const counts = countBooleanValues({ values, functionName: "all" });
    if (counts === undefined) return undefined;

    return counts.falseCount === 0;
}
