export type IntersperseArgumentsType<Item, Separator> = {
    /** The array is not mutated. */
    array: readonly Item[];

    /** Value placed between items. It is not added for an empty or single-item array. */
    separator: Separator;
};
