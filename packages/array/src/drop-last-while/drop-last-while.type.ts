import type { PredicateType } from "../types/iteratee.type.js";

export type DropLastWhileArgumentsType<Item> = {
    /** The array to copy from. A non-array returns `undefined`. */
    array: readonly Item[];

    /**
     * Reports whether the next trailing item should be skipped.
     *
     * Called as `predicate(item, index, array)`. The scan walks from the
     * end. A hole is passed as `undefined`.
     */
    predicate: PredicateType<Item>;
};
