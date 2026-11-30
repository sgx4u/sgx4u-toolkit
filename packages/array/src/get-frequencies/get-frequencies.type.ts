import type { IterateeType } from "../types/iteratee.type.js";

/** One distinct value and how often it appears. */
export type FrequencyEntryType<Item> = {
    /** The item when `by` is omitted, otherwise the key `by` returned. */
    value: unknown;
    /** The first item that produced `value`. */
    item: Item;
    /** How many items produced `value`. */
    count: number;
};

export type GetFrequenciesArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reads the value to count.
     *
     * When omitted, the items themselves are counted. Keys use SameValueZero.
     *
     * @defaultValue the item
     */
    by?: IterateeType<Item>;
};
