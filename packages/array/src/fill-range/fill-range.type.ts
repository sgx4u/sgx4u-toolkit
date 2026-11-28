export type FillRangeArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];

    value: Item;

    /**
     * First index to fill, using the same rules as `Array#fill`.
     *
     * @defaultValue 0
     */
    start?: number;

    /**
     * Index at which filling stops, using the same rules as `Array#fill`.
     *
     * @defaultValue The array length
     */
    end?: number;
};
