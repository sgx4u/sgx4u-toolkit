import type { IterateeType } from "../types/iteratee.type.js";

/**
 * A bare array is also accepted. It is treated as `{ array }`.
 */
export type GetMinArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the number to compare from one item.
     *
     * When omitted, the items themselves are compared with `<`.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item, number>;
};
