export type DropLastArgumentsType<Item> = {
    /** The array to copy from. A non-array returns `undefined`. */
    array: readonly Item[];

    /**
     * How many trailing items to skip.
     *
     * `0` keeps every item. A count past the start returns an empty
     * array. The count must be a finite integer greater than or equal
     * to `0`.
     */
    count: number;
};
