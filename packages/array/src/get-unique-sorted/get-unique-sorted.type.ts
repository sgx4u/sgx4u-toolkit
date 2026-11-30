import type { IterateeType } from "../types/iteratee.type.js";

export type GetUniqueSortedArgumentsType<Item> = {
    /** An array that is already sorted by the same key. */
    array: readonly Item[];
    /**
     * Property key or function. Omit it to compare the items themselves.
     * Adjacent keys are compared with SameValueZero.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item>;
};
