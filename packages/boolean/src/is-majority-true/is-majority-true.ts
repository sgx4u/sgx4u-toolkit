import { countBooleanValues } from "../utils/count-boolean-values.util.js";

/**
 * Reports whether `true` strictly outnumbers `false`, and a tie or an empty list is `false`.
 *
 * A tie is `false`. An empty list is `false`. The name asks a question
 * about the list. A non-boolean entry still returns `undefined`, so a bad
 * list is not reported as "no majority". The array is left unchanged.
 *
 * @throws {@link TypeError} When `values` is not an array.
 * @example
 * isMajorityTrue([true, true, false]); // true
 */
export function isMajorityTrue(
    values: readonly unknown[],
): boolean | undefined {
    const counts = countBooleanValues({
        values,
        functionName: "isMajorityTrue",
    });
    if (counts === undefined) return undefined;

    return counts.trueCount > counts.falseCount;
}
