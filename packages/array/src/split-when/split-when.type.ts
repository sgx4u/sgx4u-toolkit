import type { PredicateType } from "../types/iteratee.type.js";

export type SplitWhenArgumentsType<Item> = {
    /** The array to split. A non-array returns `undefined`. */
    array: readonly Item[];

    /**
     * Reports whether this item starts the right side.
     *
     * Called as `predicate(item, index, array)`. The first match is the
     * first item of the right side. A hole is passed as `undefined`.
     */
    predicate: PredicateType<Item>;
};
