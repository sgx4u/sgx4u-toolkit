import { countBooleanValues } from "../utils/count-boolean-values.util.js";

/**
 * Reports whether any entry is `true`, and an empty list is `false`.
 *
 * An empty list is `false`, matching `Array#some`. A non-boolean entry
 * returns `undefined`. The array is left unchanged.
 *
 * @throws {@link TypeError} When `values` is not an array.
 * @example
 * any([false, true]); // true
 */
export function any(values: readonly unknown[]): boolean | undefined {
    const counts = countBooleanValues({ values, functionName: "any" });
    if (counts === undefined) return undefined;

    return counts.trueCount > 0;
}
