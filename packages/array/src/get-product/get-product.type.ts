import type { IterateeType } from "../types/iteratee.type.js";

export type GetProductArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the number to multiply from one item.
     *
     * Omit it when the items are already finite numbers.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item, number>;
};
