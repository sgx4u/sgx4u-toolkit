import type { GetSumParamsType } from "./get-sum.type.js";
import { assertIteratee } from "../utils/iteratee.util.js";
import { readFiniteNumbers } from "../utils/numbers.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Returns the sum of the numbers in the array.
 *
 * An empty array returns `0`. A value that is not a params object, or whose
 * `array` is not an array, returns `undefined`.
 *
 * @returns The sum, `0` for an empty array, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` is set and is not an iteratee, or when an item or `by` result is not a finite number.
 */
export function getSum<Item>(
    params: GetSumParamsType<Item>,
): number | undefined;
export function getSum(input: unknown): number | undefined;
export function getSum(input: unknown): number | undefined {
    const params = readNumericParams<GetSumParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const samples = readFiniteNumbers({ array: params.array, by: params.by });
    let total = 0;
    for (const sample of samples) {
        total += sample.value;
    }
    return total;
}

/**
 * @returns Params with an array, or `undefined`.
 */
function readNumericParams<
    Params extends { array: readonly unknown[]; by?: unknown },
>(input: unknown): (Params & { array: readonly unknown[] }) | undefined {
    const params = readParams<Params>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined) return undefined;
    if (params.by !== undefined) {
        assertIteratee({ name: "by", value: params.by });
    }
    return params;
}
