import type { IterateeType } from "../types/iteratee.type.js";

export type GetStandardDeviationArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the number to measure from one item.
     *
     * Omit it when the items are already finite numbers.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item, number>;
    /**
     * When true, use the sample variance (`n - 1`).
     *
     * When false or omitted, use the population variance.
     * @defaultValue false
     */
    sample?: boolean;
};
