/** Arguments for `meanBy`. */
export type MeanByArgumentsType<Item> = {
    /**
     * The items to read.
     */
    values: readonly Item[];
    /**
     * Reads a number from each item. `index` is the position in `values`.
     */
    iteratee: (item: Item, index: number) => number;
};
