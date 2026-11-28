import type { PredicateType } from "../types/iteratee.type.js";

export type FindIndexesArgumentsType<Item> = {
    array: readonly Item[];

    /**
     * Reports whether the item's index should be kept.
     *
     * Called as `predicate(item, index, array)`. A hole is passed as
     * `undefined`.
     */
    predicate: PredicateType<Item>;
};
