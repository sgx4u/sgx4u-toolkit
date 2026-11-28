export type PadArrayEndArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];

    /**
     * Length of the result.
     *
     * A source that is already at least this long is copied unchanged.
     */
    length: number;

    /** Value repeated at the end until `length` is reached. */
    value: Item;
};
