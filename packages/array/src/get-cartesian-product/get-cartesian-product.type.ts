export type GetCartesianProductArgumentsType<Item> = {
    /**
     * Arrays to combine.
     *
     * The last array varies fastest. An empty list, or any empty array,
     * produces no tuples.
     */
    arrays: readonly (readonly Item[])[];
};
