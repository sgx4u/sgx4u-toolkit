import type { IterateeType } from "../types/iteratee.type.js";

/**
 * How {@link getPercentile} turns a rank into a number.
 *
 * `"linear"` interpolates between the surrounding values. `"nearest"` uses
 * `Math.round` on the rank.
 */
export type PercentileMethodType = "linear" | "nearest";

export type GetPercentileArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /** Percentile from 0 through 100, inclusive. */
    percentile: number;
    /**
     * Reads the number to rank from one item.
     *
     * Omit it when the items are already finite numbers.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item, number>;
    /**
     * How to resolve a rank that falls between two values.
     * @defaultValue "linear"
     */
    method?: PercentileMethodType;
};
