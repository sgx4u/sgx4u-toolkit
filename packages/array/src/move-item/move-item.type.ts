export type MoveItemArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];

    /**
     * Index of the item to move.
     *
     * A negative index counts from the end.
     */
    from: number;

    /**
     * Index the item occupies in the result.
     *
     * A negative index counts from the end. The index must exist.
     */
    to: number;
};
