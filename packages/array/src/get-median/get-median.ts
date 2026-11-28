import type { GetMedianParamsType } from "./get-median.type.js";
import { assertIteratee } from "../utils/iteratee.util.js";
import { readFiniteNumbers } from "../utils/numbers.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Returns the median of the numbers in the array.
 *
 * The numbers are sorted on a copy. An odd count returns the middle number.
 * An even count returns the mean of the two central numbers. An empty array
 * returns `undefined`. A value that is not a params object, or whose `array`
 * is not an array, returns `undefined`.
 *
 * @returns The median, or `undefined` when there is nothing to rank.
 * @throws {@link TypeError} When `by` is set and is not an iteratee, or when an item or `by` result is not a finite number.
 */
export function getMedian<Item>(
    params: GetMedianParamsType<Item>,
): number | undefined;
export function getMedian(input: unknown): number | undefined;
export function getMedian(input: unknown): number | undefined {
    const values = finiteValues(input);
    if (values === undefined || values.length === 0) return undefined;
    const sorted = values.slice().sort((left, right) => left - right);
    const middle = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 1) return sorted[middle] as number;
    const lower = sorted[middle - 1] as number;
    const upper = sorted[middle] as number;
    return (lower + upper) / 2;
}

/**
 * @returns The finite numbers, an empty array, or `undefined` when `array` is not an array.
 */
function finiteValues(input: unknown): number[] | undefined {
    const params = readParams<GetMedianParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined) return undefined;
    if (params.by !== undefined) {
        assertIteratee({ name: "by", value: params.by });
    }
    return readFiniteNumbers({ array, by: params.by }).map(
        (sample) => sample.value,
    );
}
