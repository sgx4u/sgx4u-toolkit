import type { IterateeType } from "../types/iteratee.type.js";

export type GetVarianceArgumentsType<Item> = {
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
     * When true, divide by `n - 1` (sample variance).
     *
     * When false or omitted, divide by `n` (population variance).
     * @defaultValue false
     */
    sample?: boolean;
};
