import type { PredicateType } from "../types/iteratee.type.js";

export type DropWhileArgumentsType<Item> = {
    /** The array to copy from. A non-array returns `undefined`. */
    array: readonly Item[];

    /**
     * Reports whether the next leading item should be skipped.
     *
     * Called as `predicate(item, index, array)`. The first falsy result
     * is kept. A hole is passed as `undefined`.
     */
    predicate: PredicateType<Item>;
};
