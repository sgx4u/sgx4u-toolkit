import type { IterateeType } from "../types/iteratee.type.js";
import type { DirectionType } from "../types/sort.type.js";
import { readArgumentRecord, readArray } from "./argument-record.util.js";
import {
    compareSortKeys,
    searchComparison,
    searchKeyReader,
    type SortDefaultsType,
} from "./sort.util.js";

/** The pieces of one ascending search over a sorted array. */
export type SortedSearchPlanType<Item> = {
    array: readonly Item[];
    value: Item;
    read: (item: Item) => unknown;
    target: unknown;
    collator: Intl.Collator;
    nulls: "first" | "last";
    direction: DirectionType;
};

type SortedSearchArgumentsType<Item> = {
    array: readonly Item[];
    value: Item;
    by?: IterateeType<Item>;
    locale?: string | readonly string[];
    numeric?: boolean;
};

/**
 * Validates the search options, then the array.
 *
 * @returns A search plan, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` or `numeric` has the wrong type.
 * @throws {@link RangeError} When `locale` is invalid.
 */
export function readSortedSearch<Item>(
    searchArguments: unknown,
    functionName: string,
): SortedSearchPlanType<Item> | undefined {
    const resolved =
        readArgumentRecord<SortedSearchArgumentsType<Item>>(searchArguments);
    if (resolved === undefined) return undefined;

    const search = searchComparison({
        functionName: functionName,
        defaults: sortDefaultsFrom(resolved),
        numeric: resolved.numeric === true,
    });
    const read = searchKeyReader(
        resolved.by as IterateeType<Item> | undefined,
        functionName,
    );
    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    return {
        array,
        value: resolved.value,
        read,
        target: read(resolved.value),
        collator: search.collator,
        nulls: search.nulls,
        direction: search.direction,
    };
}

/**
 * Lowest index at which the target can be inserted.
 *
 * @param plan - A validated search.
 * @returns An index from `0` through the array length.
 */
export function bisectLeft<Item>(plan: SortedSearchPlanType<Item>): number {
    return bisect({ plan, isBefore: (comparison) => comparison < 0 });
}

/**
 * First index whose item is strictly greater than the target.
 *
 * @param plan - A validated search.
 * @returns An index from `0` through the array length.
 */
export function bisectRight<Item>(plan: SortedSearchPlanType<Item>): number {
    return bisect({ plan, isBefore: (comparison) => comparison <= 0 });
}

/** Copies defined search options. Direction stays ascending. */
function sortDefaultsFrom(source: {
    locale?: string | readonly string[];
    numeric?: boolean;
}): SortDefaultsType {
    const defaults: SortDefaultsType = {};

    if (source.locale !== undefined) defaults.locale = source.locale;
    if (source.numeric !== undefined) defaults.numeric = source.numeric;

    return defaults;
}

/**
 * Finds the first index whose item is not before the target.
 *
 * @param isBefore - Whether an item with this comparison to the target sorts before the insertion point.
 */
function bisect<Item>({
    plan,
    isBefore,
}: {
    plan: SortedSearchPlanType<Item>;
    isBefore: (comparison: number) => boolean;
}): number {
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

        if (isBefore(comparison)) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }

    return low;
}
