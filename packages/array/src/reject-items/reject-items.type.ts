import type { PredicateType } from "../types/iteratee.type.js";

export type RejectItemsArgumentsType<Item> = {
    array: readonly Item[];

    /**
     * Reports whether an item should be dropped.
     *
     * Called as `predicate(item, index, array)`. An item is kept when the
     * result is falsy. A hole is passed as `undefined`.
     */
    predicate: PredicateType<Item>;
};
