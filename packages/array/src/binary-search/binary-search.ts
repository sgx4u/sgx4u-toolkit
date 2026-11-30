import type { BinarySearchArgumentsType } from "./binary-search.type.js";
import { bisectLeft, readSortedSearch } from "../utils/sorted-search.util.js";
import { compareSortKeys } from "../utils/sort.util.js";

/**
 * Returns the leftmost index of `value` in a sorted array.
 *
 * The search is a bisect-left, then an equality check. A missing value
 * returns `undefined`, including when `array` is not an array. Duplicate
 * matches prefer the leftmost index. The array is assumed sorted ascending,
 * with nullish keys and `NaN` last. A function `by` is called with the
 * item, index `0`, and a one-element array.
 *
 * @throws {@link TypeError} When `by` is not an iteratee, `numeric` is not a boolean, or `locale` has the wrong type.
 * @throws {@link RangeError} When `locale` is not a valid BCP 47 tag.
 */
export function binarySearch<Item>(
    binarySearchArguments: BinarySearchArgumentsType<Item>,
): number | undefined;
export function binarySearch(
    binarySearchArguments: unknown,
): number | undefined;
export function binarySearch(
    binarySearchArguments: unknown,
): number | undefined {
    const plan = readSortedSearch<unknown>(
        binarySearchArguments,
        "binarySearch",
    );
    if (plan === undefined) return undefined;

    const index = bisectLeft(plan);
    if (index >= plan.array.length) return undefined;

    const item = plan.array[index] as unknown;
    const comparison = compareSortKeys({
        left: plan.read(item),
        right: plan.target,
        direction: plan.direction,
        nulls: plan.nulls,
        collator: plan.collator,
    });
    if (comparison === 0) return index;

    return undefined;
}
