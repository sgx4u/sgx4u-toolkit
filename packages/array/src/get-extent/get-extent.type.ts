import type { IterateeType } from "../types/iteratee.type.js";

/** The first minimum and the first maximum. */
export type ExtentType<Item> = {
    /** The earliest strictly smallest item. */
    min: Item;
    /** The earliest strictly largest item. */
    max: Item;
};

export type GetExtentArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the number to compare from one item.
     *
     * When omitted, the items themselves are compared with `<` and `>`.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item, number>;
};
