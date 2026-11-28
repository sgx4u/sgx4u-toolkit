import type { IterateeType } from "../types/iteratee.type.js";

export type GetMedianParamsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the number to rank from one item.
     *
     * Omit it when the items are already finite numbers.
     */
    by?: IterateeType<Item, number>;
};
