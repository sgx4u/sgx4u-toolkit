import type { PredicateType } from "../types/iteratee.type.js";

export type FindIndexesArgumentsType<Item> = {
    /** The array to scan. A non-array returns `undefined` after `predicate` is checked. */
    array: readonly Item[];

    /**
     * Reports whether the item's index should be kept.
     *
     * Called as `predicate(item, index, array)`. A hole is passed as
     * `undefined`.
     */
    predicate: PredicateType<Item>;
};
