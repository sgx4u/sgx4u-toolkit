import type { IterateeType } from "../types/iteratee.type.js";

export type GetRunningTotalsArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the number to add from one item.
     *
     * Omit it when the items are already finite numbers.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item, number>;
};
