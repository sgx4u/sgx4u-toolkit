export type SwapItemsArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];

    /**
     * First index.
     *
     * A negative index counts from the end.
     */
    first: number;

    /**
     * Second index.
     *
     * A negative index counts from the end.
     */
    second: number;
};
