export type GetAtArgumentsType<Item> = {
    /** The array to read. A non-array returns `undefined`. */
    array: readonly Item[];

    /**
     * Position to read.
     *
     * A negative index counts from the end, as `Array#at` does. A
     * non-integer, or an index outside the array, returns `undefined`
     * rather than throwing.
     */
    index: number;
};
