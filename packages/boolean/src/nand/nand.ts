import { countBooleanValues } from "../utils/count-boolean-values.util.js";

/**
 * Reports the negation of `all`, and an empty list is `false`.
 *
 * An empty list is `false`, because `all([])` is `true`. A non-boolean
 * entry returns `undefined`. The array is left unchanged.
 *
 * @throws {@link TypeError} When `values` is not an array.
 * @example
 * nand([true, false]); // true
 */
export function nand(values: readonly unknown[]): boolean | undefined {
    const counts = countBooleanValues({ values, functionName: "nand" });
    if (counts === undefined) return undefined;

    return counts.falseCount > 0;
}
