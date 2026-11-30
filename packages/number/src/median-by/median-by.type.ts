/** Arguments for `medianBy`. */
export type MedianByArgumentsType<Item> = {
    /**
     * The items to read.
     */
    values: readonly Item[];
    /**
     * Reads a number from each item. `index` is the position in `values`.
     */
    iteratee: (item: Item, index: number) => number;
};
