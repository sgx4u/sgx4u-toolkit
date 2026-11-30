import type { IterateeType } from "../types/iteratee.type.js";

export type GetModeArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the key whose frequency is counted.
     *
     * When omitted, the items themselves are counted. Keys use SameValueZero.
     * The result is still the first item of each maximal key.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item>;
};
