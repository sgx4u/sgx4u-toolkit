import type { PredicateType } from "../types/iteratee.type.js";

export type UpdateWhereArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];

    /** Selects items to update. */
    predicate: PredicateType<Item>;

    /**
     * Returns the replacement for a matching item.
     *
     * This argument is always a function. It is not used as a stored value.
     */
    updater: (item: Item, index: number) => Item;

    /**
     * When true, every match is updated. Otherwise only the first match is.
     *
     * @defaultValue false
     */
    all?: boolean;
};
