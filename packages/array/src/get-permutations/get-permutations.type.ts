export type GetPermutationsArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * How many items are in each permutation.
     *
     * Defaults to the array length. `0` returns `[[]]`. A size greater than
     * the length returns `[]`.
     *
     * @defaultValue the array length
     */
    size?: number;
};
