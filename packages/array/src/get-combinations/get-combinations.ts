import type { GetCombinationsParamsType } from "./get-combinations.type.js";
import { assertNonNegativeInteger } from "../utils/number.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Returns combinations in lexicographic index order.
 *
 * Each combination is a new array of items taken by increasing index, without
 * regard to order. Duplicate values are kept when they sit at different
 * indexes. The input is not mutated. This does not throw when `size` is
 * large; it builds every combination.
 *
 * `size` of `0` returns `[[]]`. A size greater than the length returns `[]`.
 * A value that is not a params object, or whose `array` is not an array,
 * returns `undefined`.
 *
 * @throws {@link TypeError} When `size` is not a number.
 * @throws {@link RangeError} When `size` is not a finite integer greater than or equal to 0.
 */
export function getCombinations<Item>(
    params: GetCombinationsParamsType<Item>,
): Item[][] | undefined;
export function getCombinations(input: unknown): unknown[][] | undefined;
export function getCombinations(input: unknown): unknown[][] | undefined {
    const params = readParams<GetCombinationsParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined) return undefined;
    const size = assertNonNegativeInteger({ name: "size", value: params.size });
    return combinationsOf({ array, size });
}

/**
 * @param size - How many items to choose. Already validated.
 * @returns Combinations in lexicographic index order.
 */
function combinationsOf({
    array,
    size,
}: {
    array: readonly unknown[];
    size: number;
}): unknown[][] {
    if (size === 0) return [[]];
    if (size > array.length) return [];
    const result: unknown[][] = [];
    walkCombinations({ array, size, start: 0, chosen: [], result });
    return result;
}

/**
 * @param chosen - The combination being built. Mutated only as a scratch list.
 */
function walkCombinations({
    array,
    size,
    start,
    chosen,
    result,
}: {
    array: readonly unknown[];
    size: number;
    start: number;
    chosen: unknown[];
    result: unknown[][];
}): void {
    if (chosen.length === size) {
        result.push(chosen.slice());
        return;
    }
    for (let index = start; index < array.length; index += 1) {
        chosen.push(array[index] as unknown);
        walkCombinations({ array, size, start: index + 1, chosen, result });
        chosen.pop();
    }
}
