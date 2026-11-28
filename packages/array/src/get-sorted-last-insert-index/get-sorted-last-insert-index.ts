import type { DirectionType } from "../types/sort.type.js";
import type { IterateeType } from "../types/iteratee.type.js";
import type { SortDefaultsType } from "../utils/sort.util.js";
import type { GetSortedLastInsertIndexArgumentsType } from "./get-sorted-last-insert-index.type.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";
import {
    compareSortKeys,
    searchComparison,
    searchKeyReader,
} from "../utils/sort.util.js";

/** The pieces of one ascending search. */
type SearchPlanType<Item> = {
    array: readonly Item[];
    read: (item: Item) => unknown;
    target: unknown;
    collator: Intl.Collator;
    nulls: "first" | "last";
    direction: DirectionType;
};

/**
 * Returns the index after the last item that is less than or equal to `value`.
 *
 * This is the bisect-right point: the first index whose item is strictly
 * greater than `value`. The array is assumed sorted ascending, with nullish
 * keys and `NaN` last. A function `by` is called with the item, index `0`,
 * and a one-element array.
 *
 * @returns The index, from `0` through `array.length`, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` is not an iteratee, `numeric` is not a boolean, or `locale` has the wrong type.
 * @throws {@link RangeError} When `locale` is not a valid BCP 47 tag.
 */
export function getSortedLastInsertIndex<Item>(
    getSortedLastInsertIndexArguments: GetSortedLastInsertIndexArgumentsType<Item>,
): number | undefined;
export function getSortedLastInsertIndex(
    getSortedLastInsertIndexArguments: unknown,
): number | undefined;
export function getSortedLastInsertIndex(
    getSortedLastInsertIndexArguments: unknown,
): number | undefined {
    const plan = readSearch<unknown>(getSortedLastInsertIndexArguments);
    if (plan === undefined) return undefined;

    return bisectRight(plan);
}

/**
 * Validates the search options, then the array.
 *
 * @returns A search plan, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` or `numeric` has the wrong type.
 * @throws {@link RangeError} When `locale` is invalid.
 */
function readSearch<Item>(
    getSortedLastInsertIndexArguments: unknown,
): SearchPlanType<Item> | undefined {
    const resolved = readArgumentRecord<
        GetSortedLastInsertIndexArgumentsType<Item>
    >(getSortedLastInsertIndexArguments);
    if (resolved === undefined) return undefined;

    const search = searchComparison({
        defaults: sortDefaultsFrom(resolved),
        numeric: resolved.numeric === true,
    });
    const read = searchKeyReader(resolved.by as IterateeType<Item> | undefined);
    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    return {
        array,
        read,
        target: read(resolved.value),
        collator: search.collator,
        nulls: search.nulls,
        direction: search.direction,
    };
}

/**
 * Copies defined search options. DirectionType stays ascending.
 */
function sortDefaultsFrom(source: {
    locale?: string | readonly string[];
    numeric?: boolean;
}): SortDefaultsType {
    const defaults: SortDefaultsType = {};
    if (source.locale !== undefined) {
        defaults.locale = source.locale;
    }

    if (source.numeric !== undefined) {
        defaults.numeric = source.numeric;
    }

    return defaults;
}

/**
 * First index whose item is strictly greater than the target.
 *
 * @param plan - A validated search.
 * @returns An index from `0` through the array length.
 */
function bisectRight<Item>(plan: SearchPlanType<Item>): number {
    let low = 0;
    let high = plan.array.length;
    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        const item = plan.array[middle] as Item;
        const comparison = compareSortKeys({
            left: plan.read(item),
            right: plan.target,
            direction: plan.direction,
            nulls: plan.nulls,
            collator: plan.collator,
        });
        if (comparison <= 0) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }

    return low;
}
