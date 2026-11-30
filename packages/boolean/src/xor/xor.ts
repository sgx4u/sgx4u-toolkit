import { countBooleanValues } from "../utils/count-boolean-values.util.js";

/**
 * Reports whether an odd number of entries are `true`, and an empty list is `false`.
 *
 * For two values this is "different". For three or more it is parity, not
 * "exactly one". Use `exactlyOne` for that question. An empty list has an
 * even count, so the result is `false`. A non-boolean entry returns
 * `undefined`. The array is left unchanged.
 *
 * @throws {@link TypeError} When `values` is not an array.
 * @example
 * xor([true, true, true]); // true
 */
export function xor(values: readonly unknown[]): boolean | undefined {
    const counts = countBooleanValues({ values, functionName: "xor" });
    if (counts === undefined) return undefined;

    return counts.trueCount % 2 === 1;
}
