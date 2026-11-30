import { countBooleanValues } from "../utils/count-boolean-values.util.js";

/**
 * Counts entries that are `true`, and an empty list is `0`.
 *
 * An empty list is `0`. A non-boolean entry returns `undefined` rather than
 * a partial count. The array is left unchanged.
 *
 * @throws {@link TypeError} When `values` is not an array.
 * @example
 * countTrue([true, false, true]); // 2
 */
export function countTrue(values: readonly unknown[]): number | undefined {
    const counts = countBooleanValues({ values, functionName: "countTrue" });
    if (counts === undefined) return undefined;

    return counts.trueCount;
}
