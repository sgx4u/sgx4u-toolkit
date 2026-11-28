import type {
    GetPercentileParamsType,
    PercentileMethodType,
} from "./get-percentile.type.js";
import { assertChoice, rangeError } from "../utils/errors.util.js";
import { assertIteratee } from "../utils/iteratee.util.js";
import { assertFiniteNumber } from "../utils/number.util.js";
import { readFiniteNumbers } from "../utils/numbers.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/** Methods `getPercentile` accepts. */
const percentileMethods = ["linear", "nearest"] as const;

/**
 * Returns a percentile of the numbers in the array.
 *
 * The numbers are sorted on a copy. The rank is
 * `(percentile / 100) * (length - 1)`. `"linear"` interpolates between the
 * floor and ceiling. `"nearest"` uses `Math.round`. One item returns that
 * number for every percentile.
 *
 * An empty array returns `undefined`. A value that is not a params object,
 * or whose `array` is not an array, returns `undefined`.
 *
 * @returns The percentile, or `undefined` when there is nothing to rank.
 * @throws {@link TypeError} When `percentile` is not a number, when `by` is set and is not an iteratee, or when an item or `by` result is not a finite number.
 * @throws {@link RangeError} When `percentile` is not finite or is outside 0 through 100, or when `method` is not `"linear"` or `"nearest"`.
 */
export function getPercentile<Item>(
    params: GetPercentileParamsType<Item>,
): number | undefined;
export function getPercentile(input: unknown): number | undefined;
export function getPercentile(input: unknown): number | undefined {
    const params = readParams<GetPercentileParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined) return undefined;
    const percentile = assertFiniteNumber({
        name: "percentile",
        value: params.percentile,
    });
    if (percentile < 0 || percentile > 100) {
        throw rangeError({
            name: "percentile",
            requirement: "a finite number from 0 through 100",
            received: percentile,
        });
    }
    assertChoice({
        name: "method",
        value: params.method,
        choices: percentileMethods,
    });
    if (params.by !== undefined) {
        assertIteratee({ name: "by", value: params.by });
    }
    const samples = readFiniteNumbers({ array, by: params.by });
    if (samples.length === 0) return undefined;
    const sorted = samples
        .map((sample) => sample.value)
        .sort((left, right) => left - right);
    const method: PercentileMethodType = params.method ?? "linear";
    return percentileAt({ sorted, percentile, method });
}

/**
 * @param sorted - Numbers in ascending order. At least one.
 * @param percentile - A finite number from 0 through 100.
 */
function percentileAt({
    sorted,
    percentile,
    method,
}: {
    sorted: readonly number[];
    percentile: number;
    method: PercentileMethodType;
}): number {
    const rank = (percentile / 100) * (sorted.length - 1);
    if (method === "nearest") return sorted[Math.round(rank)] as number;
    const lowerIndex = Math.floor(rank);
    const upperIndex = Math.ceil(rank);
    const lower = sorted[lowerIndex] as number;
    const upper = sorted[upperIndex] as number;
    if (lowerIndex === upperIndex) return lower;
    const fraction = rank - lowerIndex;
    return lower * (1 - fraction) + upper * fraction;
}
