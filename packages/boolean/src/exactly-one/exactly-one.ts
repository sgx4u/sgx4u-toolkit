import { countBooleanValues } from "../utils/count-boolean-values.util.js";

/**
 * Reports whether precisely one entry is `true`, and an empty list is `false`.
 *
 * This is the question most callers mean by "xor" once a list has more than
 * two values. An empty list is `false`. A non-boolean entry returns
 * `undefined`. The array is left unchanged.
 *
 * @throws {@link TypeError} When `values` is not an array.
 * @example
 * exactlyOne([true, false, false]); // true
 */
export function exactlyOne(values: readonly unknown[]): boolean | undefined {
    const counts = countBooleanValues({ values, functionName: "exactlyOne" });
    if (counts === undefined) return undefined;

    return counts.trueCount === 1;
}
